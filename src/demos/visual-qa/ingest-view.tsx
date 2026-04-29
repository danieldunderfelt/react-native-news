import { useCallback, useEffect, useRef, useState } from 'react'
import { type DimensionValue, Text, View } from 'react-native'
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera'
import { type Message, useLLM, useObjectDetection } from 'react-native-executorch'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { Button, ButtonText } from '@/components/ui/button'

import { SUBJECT_DESCRIPTION_SYSTEM_PROMPT, describeSubject, descriptionPrompt } from './ai'
import { addRecord, listRecords, updateSessionStatus } from './db'
import { cropDetectionFromPhoto, preparePhotoForDetection } from './image-crop'
import { addRecordDocument } from './rag'
import { iou, readableLabel, subjectKeyFor } from './labels'
import { DETECTION_MODEL, MAX_RECORDS_PER_SESSION, VISION_LANGUAGE_MODEL } from './models'
import { visualQaQueryKeys } from './query'
import type { BBox, SubjectCandidate, VisualDetection, VisualQaRecord, VisualQaSession } from './types'

type IngestViewProps = {
  session: VisualQaSession
  onSessionReady: (session: VisualQaSession) => void
  onClose: () => void
}

const emptyRecords: VisualQaRecord[] = []
const DETECTION_THRESHOLD = 0.52

type DetectedObject = {
  bbox: BBox
  label: string
  score: number
}

type QueueProgress = {
  activeName: string | null
  pending: number
}

function mergeRecords(current: VisualQaRecord[], incoming: VisualQaRecord[]) {
  const merged = [...current]
  const seen = new Set(current.map((record) => record.id))

  for (const record of incoming) {
    if (seen.has(record.id)) {
      continue
    }

    seen.add(record.id)
    merged.push(record)
  }

  return merged.sort((a, b) => a.ordinal - b.ordinal)
}

function detectionId(detection: DetectedObject, index: number) {
  const bbox = detection.bbox

  return `${detection.label}:${index}:${Math.round(bbox.x1)}:${Math.round(bbox.y1)}:${Math.round(bbox.x2)}:${Math.round(bbox.y2)}`
}

function normalizeDetection({
  detection,
  index,
  photoUri,
  photoSize,
  targetLabels,
}: {
  detection: DetectedObject
  index: number
  photoUri: string
  photoSize: { width: number; height: number }
  targetLabels: string[]
}): VisualDetection {
  const label = detection.label.toUpperCase()

  return {
    id: detectionId(detection, index),
    label,
    score: detection.score,
    bbox: detection.bbox,
    isTarget: targetLabels.includes(label),
    frameSize: photoSize,
    sourceImageUri: photoUri,
  }
}

function percent(value: number, total: number): DimensionValue {
  if (!total) {
    return '0%'
  }

  return `${Math.max(0, Math.min(100, (value / total) * 100))}%`
}

function errorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  try {
    return JSON.stringify(error)
  } catch {
    return 'Unknown error'
  }
}

export function IngestView({ session, onSessionReady, onClose }: IngestViewProps) {
  const queryClient = useQueryClient()
  const { hasPermission, requestPermission } = useCameraPermission()
  const device = useCameraDevice('back')
  const photoOutput = usePhotoOutput({ qualityPrioritization: 'speed', quality: 0.82 })
  const detectionModel = useObjectDetection({ model: DETECTION_MODEL })
  const visionLanguageModel = useLLM({ model: VISION_LANGUAGE_MODEL })
  const [detections, setDetections] = useState<VisualDetection[]>([])
  const [status, setStatus] = useState('Waiting for real camera detections')
  const [isScanning, setIsScanning] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const [queueProgress, setQueueProgress] = useState<QueueProgress>({ activeName: null, pending: 0 })
  const processingKeysRef = useRef(new Set<string>())
  const queuedSubjectsRef = useRef<SubjectCandidate[]>([])
  const activeSubjectRef = useRef<SubjectCandidate | null>(null)
  const queueDrainResolversRef = useRef<Array<() => void>>([])
  const isProcessingQueueRef = useRef(false)
  const recordsRef = useRef<VisualQaRecord[]>([])
  const recordsQuery = useQuery({
    queryKey: visualQaQueryKeys.records(session.id),
    queryFn: () => listRecords(session.id),
  })
  const records = recordsQuery.data ?? emptyRecords

  useEffect(() => {
    if (!hasPermission) {
      void requestPermission()
    }
  }, [hasPermission, requestPermission])

  useEffect(() => {
    recordsRef.current = mergeRecords(recordsRef.current, records)
  }, [records])

  const refreshQueueProgress = useCallback(() => {
    setQueueProgress((progress) => ({
      activeName: progress.activeName,
      pending: queuedSubjectsRef.current.length,
    }))
  }, [])

  const resolveQueueDrain = useCallback(() => {
    if (isProcessingQueueRef.current || queuedSubjectsRef.current.length) {
      return
    }

    const resolvers = queueDrainResolversRef.current
    queueDrainResolversRef.current = []
    resolvers.forEach((resolve) => resolve())
  }, [])

  const waitForSubjectQueue = useCallback(() => {
    if (!isProcessingQueueRef.current && !queuedSubjectsRef.current.length) {
      return Promise.resolve()
    }

    return new Promise<void>((resolve) => {
      queueDrainResolversRef.current.push(resolve)
    })
  }, [])

  const storeSubject = useCallback(
    async (candidate: SubjectCandidate) => {
      const { detection, displayName, subjectKey } = candidate
      const photoUri = detection.sourceImageUri

      if (!photoUri) {
        throw new Error('No source image available for detected subject.')
      }

      setStatus(`Cropping ${displayName}`)
      const cropImageUri = await cropDetectionFromPhoto({
        detection,
        photoUri,
      })
      const cropCandidate = { ...candidate, cropImageUri }

      setStatus(`Describing ${displayName}`)
      const description = visionLanguageModel.isReady
        ? await visionLanguageModel.generate([
            {
              role: 'system',
              content: SUBJECT_DESCRIPTION_SYSTEM_PROMPT,
            },
            {
              role: 'user',
              content: descriptionPrompt(session, cropCandidate),
              mediaPath: cropImageUri,
            } satisfies Message,
          ])
        : await describeSubject(session, cropCandidate)
      const record = await addRecord({
        sessionId: session.id,
        ordinal: recordsRef.current.length + 1,
        subjectKey,
        label: detection.label,
        displayName,
        description,
        confidence: detection.score,
        bbox: detection.bbox,
        tags: [detection.label, ...session.targetLabels],
      })
      const nextRecords = mergeRecords(recordsRef.current, [record])
      recordsRef.current = nextRecords
      queryClient.setQueryData<VisualQaRecord[]>(visualQaQueryKeys.records(session.id), (current = []) =>
        mergeRecords(current, [record]),
      )

      try {
        await addRecordDocument(session, record)
      } catch {
        setStatus(`Stored ${displayName}; embedding model is not ready yet`)
      }

      setStatus(`Stored ${record.displayName}`)
    },
    [queryClient, session, visionLanguageModel],
  )

  const processNextQueuedSubject = useCallback(async (): Promise<void> => {
    if (!queuedSubjectsRef.current.length || recordsRef.current.length >= MAX_RECORDS_PER_SESSION) {
      if (recordsRef.current.length >= MAX_RECORDS_PER_SESSION) {
        queuedSubjectsRef.current.forEach((candidate) => {
          processingKeysRef.current.delete(candidate.subjectKey)
        })
        queuedSubjectsRef.current = []
      }

      setQueueProgress({ activeName: null, pending: queuedSubjectsRef.current.length })
      return
    }

    const candidate = queuedSubjectsRef.current.shift()

    if (!candidate) {
      setQueueProgress({ activeName: null, pending: queuedSubjectsRef.current.length })
      return
    }

    activeSubjectRef.current = candidate
    setQueueProgress({ activeName: candidate.displayName, pending: queuedSubjectsRef.current.length })

    try {
      await storeSubject(candidate)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : `Could not store ${candidate.displayName}`)
    } finally {
      activeSubjectRef.current = null
      processingKeysRef.current.delete(candidate.subjectKey)
      setQueueProgress({ activeName: null, pending: queuedSubjectsRef.current.length })
    }

    return processNextQueuedSubject()
  }, [storeSubject])

  const processSubjectQueue = useCallback(async () => {
    if (isProcessingQueueRef.current) {
      return
    }

    isProcessingQueueRef.current = true

    try {
      await processNextQueuedSubject()
    } finally {
      isProcessingQueueRef.current = false
      setQueueProgress({ activeName: null, pending: queuedSubjectsRef.current.length })
      resolveQueueDrain()
    }
  }, [processNextQueuedSubject, resolveQueueDrain])

  const finishIngest = useCallback(async () => {
    setIsFinishing(true)
    setStatus('Finishing subject descriptions')
    await waitForSubjectQueue()
    await updateSessionStatus(session.id, 'ready')
    onSessionReady({ ...session, status: 'ready', recordCount: recordsRef.current.length })
  }, [onSessionReady, session, waitForSubjectQueue])

  const acceptDetections = useCallback(
    (nextDetections: VisualDetection[]) => {
      setDetections(nextDetections)

      for (const detection of nextDetections) {
        const knownSubjectCount = recordsRef.current.length + processingKeysRef.current.size

        if (!detection.isTarget || knownSubjectCount >= MAX_RECORDS_PER_SESSION) {
          continue
        }

        const sourceKey = detection.sourceImageUri ?? detection.id
        const subjectKey = subjectKeyFor(detection.label, detection.bbox, sourceKey)
        const overlapsExisting = recordsRef.current.some(
          (record) =>
            record.subjectKey.startsWith(`${sourceKey}:`) &&
            record.label === detection.label &&
            iou(record.bbox, detection.bbox) > 0.55,
        )

        if (overlapsExisting) {
          continue
        }

        if (processingKeysRef.current.has(subjectKey)) {
          continue
        }

        processingKeysRef.current.add(subjectKey)
        const queuedSameLabelCount = queuedSubjectsRef.current.filter(
          (candidate) => candidate.detection.label === detection.label,
        ).length
        const activeSameLabelCount = activeSubjectRef.current?.detection.label === detection.label ? 1 : 0
        const ordinal =
          recordsRef.current.filter((record) => record.label === detection.label).length +
          queuedSameLabelCount +
          activeSameLabelCount +
          1
        const displayName = `${readableLabel(detection.label)} ${ordinal}`
        const candidate: SubjectCandidate = { detection, subjectKey, displayName, ordinal }

        queuedSubjectsRef.current.push(candidate)
      }

      refreshQueueProgress()
      void processSubjectQueue()
    },
    [processSubjectQueue, refreshQueueProgress],
  )

  async function scanFrame() {
    if (!detectionModel.isReady || isScanning) {
      return
    }

    setIsScanning(true)
    setStatus('Capturing frame')

    try {
      const photo = await photoOutput.capturePhotoToFile(
        { enableShutterSound: false, flashMode: 'off' },
        {},
      )
      const photoUri = photo.filePath.startsWith('file://') ? photo.filePath : `file://${photo.filePath}`
      console.info('[Visual QA] Captured photo for scan', { photoUri })

      setStatus('Preparing captured frame')
      const preparedPhoto = await preparePhotoForDetection(photoUri)
      console.info('[Visual QA] Prepared detection image', {
        uri: preparedPhoto.uri,
        size: preparedPhoto.size,
      })

      setStatus('Running YOLO detector')
      const result = await detectionModel.forward(preparedPhoto.uri, {
        detectionThreshold: DETECTION_THRESHOLD,
        inputSize: 384,
        iouThreshold: 0.45,
      })
      console.info('[Visual QA] YOLO detector result', { count: result.length })
      const normalized = result.map((detection, index) =>
        normalizeDetection({
          detection: {
            bbox: detection.bbox,
            label: detection.label,
            score: detection.score,
          },
          index,
          photoSize: preparedPhoto.size,
          photoUri: preparedPhoto.uri,
          targetLabels: session.targetLabels,
        }),
      )

      setStatus(normalized.length ? `Found ${normalized.length} target detections` : 'No targets found')
      acceptDetections(normalized)
    } catch (error) {
      const message = errorMessage(error)
      console.error('[Visual QA] Could not scan current frame', error)
      setStatus(`Could not scan current frame: ${message}`)
    } finally {
      setIsScanning(false)
    }
  }

  const detectorError = detectionModel.error ? errorMessage(detectionModel.error) : null
  const modelStatus = detectorError
    ? `YOLO detector error: ${detectorError}`
    : detectionModel.isReady
    ? `${status} · ${visionLanguageModel.isReady ? 'VLM crop descriptions' : 'loading VLM'}${
        queueProgress.activeName || queueProgress.pending
          ? ` · ${queueProgress.activeName ? `processing ${queueProgress.activeName}` : 'queue idle'}${
              queueProgress.pending ? `, ${queueProgress.pending} queued` : ''
            }`
          : ''
      }`
    : 'Loading YOLO detector'
  const hasQueuedSubjects = Boolean(queueProgress.activeName || queueProgress.pending)

  return (
    <View className='gap-5'>
      <View className='flex-row items-center justify-between'>
        <View>
          <Text className='text-lg font-bold uppercase tracking-[3px] text-mint'>Visual ingest</Text>
          <Text className='mt-2 text-4xl font-black tracking-[-1px] text-ink'>{session.title}</Text>
          <Text className='mt-2 text-lg leading-7 text-ink-muted'>
            Targets: {session.targetLabels.map(readableLabel).join(', ')}
          </Text>
        </View>
        <Button variant='ghost' onPress={onClose}>
          <ButtonText variant='ghost'>Close</ButtonText>
        </Button>
      </View>

      <View className='flex-row gap-5'>
        <View className='h-[430px] flex-1 overflow-hidden rounded-[28px] border border-border-subtle bg-canvas'>
          {hasPermission && device ? (
            <Camera
              device={device}
              isActive={session.status === 'ingesting'}
              orientationSource='device'
              outputs={[photoOutput]}
              style={{ bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 }}
            />
          ) : (
            <View className='flex-1 items-center justify-center px-8'>
              <Text className='text-center text-2xl font-bold text-ink'>
                {hasPermission ? 'No camera found' : 'Waiting for camera permission'}
              </Text>
            </View>
          )}

          {detections.map((detection) => (
            <View
              key={detection.id}
              className={
                detection.isTarget
                  ? 'absolute rounded-2xl border-4 border-accent'
                  : 'absolute rounded-2xl border-2 border-border-subtle'
              }
              style={{
                left: percent(detection.bbox.x1, detection.frameSize?.width ?? 1),
                top: percent(detection.bbox.y1, detection.frameSize?.height ?? 1),
                width: percent(detection.bbox.x2 - detection.bbox.x1, detection.frameSize?.width ?? 1),
                height: percent(detection.bbox.y2 - detection.bbox.y1, detection.frameSize?.height ?? 1),
              }}>
              <Text className='self-start rounded-full bg-ink px-3 py-1 text-xs font-bold text-canvas'>
                {readableLabel(detection.label)} {Math.round(detection.score * 100)}%
              </Text>
            </View>
          ))}
        </View>

        <View className='w-80 gap-4 rounded-[28px] border border-border-subtle bg-panel-soft p-5'>
          <Text className='text-sm font-bold uppercase tracking-[3px] text-accent-soft'>Status</Text>
          <Text className='text-xl font-bold text-ink'>{modelStatus}</Text>
          <Text className='text-lg leading-7 text-ink-muted'>
            Stored {records.length}/{MAX_RECORDS_PER_SESSION} unique subjects.
          </Text>

          <View className='max-h-56 gap-2'>
            {records.slice(-5).map((record) => (
              <Text key={record.id} className='text-sm leading-5 text-ink-muted'>
                {record.displayName}: {record.description}
              </Text>
            ))}
          </View>

          <Button disabled={!detectionModel.isReady || isScanning || isFinishing} onPress={() => void scanFrame()}>
            <ButtonText>{isScanning ? 'Scanning...' : 'Scan frame'}</ButtonText>
          </Button>

          <Button className='mt-auto' disabled={isFinishing} onPress={() => void finishIngest()}>
            <ButtonText>
              {isFinishing
                ? hasQueuedSubjects
                  ? 'Finishing descriptions...'
                  : 'Opening QA...'
                : 'Continue to QA'}
            </ButtonText>
          </Button>
        </View>
      </View>
    </View>
  )
}
