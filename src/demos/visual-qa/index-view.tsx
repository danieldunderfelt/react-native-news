import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { Button, ButtonText } from '@/components/ui/button'

import { createSession, deleteSession } from './db'
import { readableLabel } from './labels'
import {
  downloadVisualQaModels,
  type ModelDownloadProgress,
  type getVisualQaModelReadiness,
} from './model-cache'
import { visualQaQueryKeys } from './query'
import type { VisualQaSession } from './types'

type IndexViewProps = {
  modelReadiness?: Awaited<ReturnType<typeof getVisualQaModelReadiness>>
  modelsLoading: boolean
  sessions: VisualQaSession[]
  onCreateSession: (session: VisualQaSession) => void
  onOpenSession: (session: VisualQaSession) => void
}

export function IndexView({
  modelReadiness,
  modelsLoading,
  sessions,
  onCreateSession,
  onOpenSession,
}: IndexViewProps) {
  const queryClient = useQueryClient()
  const [prompt, setPrompt] = useState('')
  const [downloadProgress, setDownloadProgress] = useState<ModelDownloadProgress | null>(null)
  const createSessionMutation = useMutation({
    mutationFn: createSession,
    onSuccess: (session) => {
      void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.sessions })
      onCreateSession(session)
    },
  })
  const deleteSessionMutation = useMutation({
    mutationFn: deleteSession,
    onSuccess: (_result, sessionId) => {
      queryClient.removeQueries({ queryKey: visualQaQueryKeys.records(sessionId) })
      queryClient.removeQueries({ queryKey: visualQaQueryKeys.messages(sessionId) })
      void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.sessions })
    },
  })
  const modelDownloadMutation = useMutation({
    mutationFn: () =>
      downloadVisualQaModels({
        includeQaModel: false,
        onProgress: setDownloadProgress,
      }),
    onSuccess: () => {
      setDownloadProgress(null)
      void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.modelReadiness })
    },
  })
  const requiredModels = modelReadiness?.statuses.filter((asset) => asset.requiredForIngest) ?? []
  const readyRequiredModels = requiredModels.filter((asset) => asset.exists).length
  const modelsReady = Boolean(modelReadiness?.requiredReady)
  const canStartSession = modelsReady && !createSessionMutation.isPending && !modelDownloadMutation.isPending

  function startSession() {
    if (!canStartSession) {
      return
    }

    createSessionMutation.mutate(prompt)
  }

  const progressLabel =
    downloadProgress && downloadProgress.totalBytes > 0
      ? `${downloadProgress.currentFile}: ${Math.round(
          (downloadProgress.downloadedBytes / downloadProgress.totalBytes) * 100,
        )}%`
      : downloadProgress?.currentFile

  return (
    <View className='gap-8'>
      <View>
        <Text className='text-lg font-bold uppercase tracking-[3px] text-mint'>
          On-device AI demo
        </Text>
        <Text className='mt-3 text-5xl font-black tracking-[-2px] text-ink'>Visual QA</Text>
        <Text className='mt-3 max-w-[820px] text-xl leading-8 text-ink-muted'>
          Scan subjects with VisionCamera and ExecuTorch, store LLM descriptions in local RAG, then
          ask questions against the local database.
        </Text>
      </View>

      <View className='flex-row gap-6'>
        <View className='flex-1 gap-3 rounded-[28px] border border-border-subtle bg-panel-soft p-5'>
          <Text className='text-sm font-bold uppercase tracking-[3px] text-accent-soft'>
            Previous sessions
          </Text>

          {sessions.length ? (
            sessions.map((session) => (
              <View
                key={session.id}
                className='flex-row items-center gap-3 rounded-3xl border border-border-subtle bg-panel px-5 py-4'>
                <Pressable
                  className='min-w-0 flex-1'
                  onPress={() => onOpenSession({ ...session, status: 'ready' })}>
                  <Text className='text-xl font-bold text-ink'>{session.title}</Text>
                  <Text className='mt-1 text-sm leading-5 text-ink-muted'>
                    {session.recordCount} records ·{' '}
                    {session.targetLabels.map(readableLabel).join(', ')}
                  </Text>
                </Pressable>
                <Button
                  className='border-accent-soft px-4 py-2'
                  disabled={deleteSessionMutation.isPending}
                  variant='ghost'
                  onPress={() => deleteSessionMutation.mutate(session.id)}>
                  <ButtonText className='text-accent-soft' variant='ghost'>
                    Delete
                  </ButtonText>
                </Button>
              </View>
            ))
          ) : (
            <Text className='rounded-3xl border border-border-subtle bg-panel px-5 py-4 text-lg leading-7 text-ink-muted'>
              No sessions yet. Start a scan to create the local database.
            </Text>
          )}
        </View>

        <View className='w-[420px] gap-4 rounded-[28px] border border-border-subtle bg-panel-soft p-5'>
          <Text className='text-sm font-bold uppercase tracking-[3px] text-accent-soft'>
            New visual scan
          </Text>
          <View className='rounded-3xl border border-border-subtle bg-panel p-4'>
            <Text className='text-lg font-bold text-ink'>
              {modelsReady
                ? 'Models ready'
                : modelsLoading
                  ? 'Checking models...'
                  : `Models ready ${readyRequiredModels}/${requiredModels.length}`}
            </Text>
            <Text className='mt-2 text-sm leading-5 text-ink-muted'>
              Large ExecuTorch models are downloaded into the app cache instead of bundled with
              Metro.
            </Text>
            {progressLabel ? (
              <Text className='mt-2 text-sm font-bold text-mint'>{progressLabel}</Text>
            ) : null}
            {modelDownloadMutation.error ? (
              <Text className='mt-2 text-sm leading-5 text-accent-soft'>
                {modelDownloadMutation.error instanceof Error
                  ? modelDownloadMutation.error.message
                  : 'Could not download models.'}
              </Text>
            ) : null}
            <Button
              className='mt-4'
              disabled={modelDownloadMutation.isPending || modelsReady}
              onPress={() => modelDownloadMutation.mutate()}>
              <ButtonText>
                {modelDownloadMutation.isPending
                  ? 'Downloading models...'
                  : modelsReady
                    ? 'Ready for ingest'
                    : 'Download ingest models'}
              </ButtonText>
            </Button>
          </View>
          <Text className='text-lg leading-7 text-ink-muted'>
            Describe what to look for. The demo maps common words to COCO classes.
          </Text>
          <TextInput
            className='min-h-28 rounded-3xl border border-border-subtle bg-panel px-5 py-4 text-xl leading-7 text-ink'
            multiline
            onChangeText={setPrompt}
            placeholder='Find people, laptops, bottles, chairs...'
            placeholderTextColor='#80798e'
            value={prompt}
          />
          <Button disabled={!canStartSession} onPress={startSession}>
            <ButtonText>
              {createSessionMutation.isPending
                ? 'Starting...'
                : modelsReady
                  ? 'Start visual scan'
                  : 'Download models first'}
            </ButtonText>
          </Button>
        </View>
      </View>
    </View>
  )
}
