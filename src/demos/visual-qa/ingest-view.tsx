import { useCallback, useEffect, useRef, useState } from 'react'
import { Text, View } from 'react-native'
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Button, ButtonText } from '@/components/ui/button'

import { describeSubject } from './ai'
import { addRecord, listRecords, updateSessionStatus } from './db'
import { addRecordDocument } from './rag'
import { iou, readableLabel, subjectKeyFor } from './labels'
import { MAX_RECORDS_PER_SESSION } from './models'
import { visualQaQueryKeys } from './query'
import type { SubjectCandidate, VisualDetection, VisualQaRecord, VisualQaSession } from './types'

type IngestViewProps = {
  session: VisualQaSession
  onSessionReady: (session: VisualQaSession) => void
  onClose: () => void
}

const syntheticDetections: VisualDetection[] = [
  {
    id: 'synthetic-person',
    label: 'PERSON',
    score: 0.93,
    bbox: { x1: 120, y1: 70, x2: 280, y2: 340 },
    isTarget: true,
  },
  {
    id: 'synthetic-laptop',
    label: 'LAPTOP',
    score: 0.84,
    bbox: { x1: 420, y1: 220, x2: 640, y2: 360 },
    isTarget: true,
  },
]

const emptyRecords: VisualQaRecord[] = []

export function IngestView({ session, onSessionReady, onClose }: IngestViewProps) {
  const queryClient = useQueryClient()
  const { hasPermission, requestPermission } = useCameraPermission()
  const device = useCameraDevice('back')
  const [detections, setDetections] = useState<VisualDetection[]>([])
  const [status, setStatus] = useState('Loading models')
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
      const description = await describeSubject(session, candidate)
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
    onError: (_error, { subjectKey }) => {
      processingKeysRef.current.delete(subjectKey)
      setStatus('Could not store the latest subject')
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

  useEffect(() => {
    if (records.length === 0) {
      const timer = setTimeout(() => {
        const targetDetections = syntheticDetections.map((detection) => ({
          ...detection,
          isTarget: session.targetLabels.includes(detection.label),
        }))

        acceptDetections(targetDetections)
      }, 900)

      return () => clearTimeout(timer)
    }

    return undefined
  }, [acceptDetections, records.length, session.targetLabels])

  const modelStatus = `${status} · SimCam-safe ingest mode`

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
                left: `${Math.max(0, Math.min(92, detection.bbox.x1 / 7))}%`,
                top: `${Math.max(0, Math.min(86, detection.bbox.y1 / 5))}%`,
                width: `${Math.max(8, Math.min(40, (detection.bbox.x2 - detection.bbox.x1) / 7))}%`,
                height: `${Math.max(8, Math.min(50, (detection.bbox.y2 - detection.bbox.y1) / 5))}%`,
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
