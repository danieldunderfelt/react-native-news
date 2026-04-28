import { useCallback, useEffect, useRef, useState } from 'react'
import { type DimensionValue, Text, View } from 'react-native'
import {
  Camera,
  type Frame,
  useCameraDevice,
  useCameraPermission,
  useFrameOutput,
  usePhotoOutput,
} from 'react-native-vision-camera'
import { scheduleOnRN } from 'react-native-worklets'
import { type Message, useLLM, useObjectDetection } from 'react-native-executorch'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Button, ButtonText } from '@/components/ui/button'

import { describeSubject, descriptionPrompt } from './ai'
import { addRecord, listRecords, updateSessionStatus } from './db'
import { cropDetectionFromPhoto } from './image-crop'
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

function detectionId(detection: DetectedObject, index: number) {
  const bbox = detection.bbox

  return `${detection.label}:${index}:${Math.round(bbox.x1)}:${Math.round(bbox.y1)}:${Math.round(bbox.x2)}:${Math.round(bbox.y2)}`
}

function normalizeDetection({
  detection,
  frame,
  index,
  targetLabels,
}: {
  detection: DetectedObject
  frame: Frame
  index: number
  targetLabels: string[]
}): VisualDetection {
  return {
    id: detectionId(detection, index),
    label: detection.label,
    score: detection.score,
    bbox: detection.bbox,
    isTarget: targetLabels.includes(detection.label),
    frameSize: { width: frame.width, height: frame.height },
  }
}

function percent(value: number, total: number): DimensionValue {
  if (!total) {
    return '0%'
  }

  return `${Math.max(0, Math.min(100, (value / total) * 100))}%`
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
  const processingKeysRef = useRef(new Set<string>())
  const recordsRef = useRef<VisualQaRecord[]>([])
  const recordsQuery = useQuery({
    queryKey: visualQaQueryKeys.records(session.id),
    queryFn: () => listRecords(session.id),
  })
  const addRecordMutation = useMutation({
    mutationFn: async (candidate: SubjectCandidate) => {
      const { detection, displayName, subjectKey } = candidate

      setStatus(`Describing ${displayName}`)
      const photo = await photoOutput.capturePhotoToFile(
        { enableShutterSound: false, flashMode: 'off' },
        {},
      )
      const photoUri = photo.filePath.startsWith('file://') ? photo.filePath : `file://${photo.filePath}`
      const cropImageUri = await cropDetectionFromPhoto({
        detection,
        photoUri,
      })
      const cropCandidate = { ...candidate, cropImageUri }
      const description = visionLanguageModel.isReady
        ? await visionLanguageModel.generate([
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

      try {
        await addRecordDocument(session, record)
      } catch {
        setStatus(`Stored ${displayName}; embedding model is not ready yet`)
      }

      return { record, subjectKey }
    },
    onSuccess: async ({ record, subjectKey }) => {
      const nextRecords = [...recordsRef.current, record]
      recordsRef.current = nextRecords
      queryClient.setQueryData(visualQaQueryKeys.records(session.id), nextRecords)
      processingKeysRef.current.delete(subjectKey)
      setStatus(`Stored ${record.displayName}`)

      if (nextRecords.length >= MAX_RECORDS_PER_SESSION) {
        await finishIngest()
      }
    },
    onError: (error, { subjectKey }) => {
      processingKeysRef.current.delete(subjectKey)
      setStatus(error instanceof Error ? error.message : 'Could not store the latest subject')
    },
  })
  const records = recordsQuery.data ?? emptyRecords

  useEffect(() => {
    if (!hasPermission) {
      void requestPermission()
    }
  }, [hasPermission, requestPermission])

  useEffect(() => {
    recordsRef.current = records
  }, [records])

  const finishIngest = useCallback(async () => {
    await updateSessionStatus(session.id, 'ready')
    onSessionReady({ ...session, status: 'ready', recordCount: recordsRef.current.length })
  }, [onSessionReady, session])

  const acceptDetections = useCallback(
    (nextDetections: VisualDetection[]) => {
      setDetections(nextDetections)

      if (addRecordMutation.isPending) {
        return
      }

      for (const detection of nextDetections) {
        if (!detection.isTarget || recordsRef.current.length >= MAX_RECORDS_PER_SESSION) {
          continue
        }

        const overlapsExisting = recordsRef.current.some(
          (record) => record.label === detection.label && iou(record.bbox, detection.bbox) > 0.55,
        )

        if (overlapsExisting) {
          continue
        }

        const subjectKey = subjectKeyFor(detection.label, detection.bbox)

        if (processingKeysRef.current.has(subjectKey)) {
          continue
        }

        processingKeysRef.current.add(subjectKey)
        const ordinal = recordsRef.current.filter((record) => record.label === detection.label).length + 1
        const displayName = `${readableLabel(detection.label)} ${ordinal}`
        const candidate: SubjectCandidate = { detection, subjectKey, displayName, ordinal }

        addRecordMutation.mutate(candidate)
      }
    },
    [addRecordMutation],
  )

  const runDetectionOnFrame = detectionModel.runOnFrame
  const frameOutput = useFrameOutput({
    pixelFormat: 'rgb',
    dropFramesWhileBusy: true,
    onFrame: useCallback(
      (frame: Frame) => {
        'worklet'

        try {
          if (!runDetectionOnFrame) {
            return
          }

          const result = runDetectionOnFrame(frame, false, {
            detectionThreshold: DETECTION_THRESHOLD,
            iouThreshold: 0.45,
          })

          if (result) {
            const normalized = result.map((detection, index) =>
              normalizeDetection({ detection, frame, index, targetLabels: session.targetLabels }),
            )

            scheduleOnRN(acceptDetections, normalized)
          }
        } finally {
          frame.dispose()
        }
      },
      [acceptDetections, runDetectionOnFrame, session.targetLabels],
    ),
  })

  const modelStatus = detectionModel.isReady
    ? `${status} · ${visionLanguageModel.isReady ? 'VLM crop descriptions' : 'loading VLM'}`
    : 'Loading YOLO detector'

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
              outputs={[photoOutput, frameOutput]}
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

          <Button className='mt-auto' onPress={() => void finishIngest()}>
            <ButtonText>Continue to QA</ButtonText>
          </Button>
        </View>
      </View>
    </View>
  )
}
