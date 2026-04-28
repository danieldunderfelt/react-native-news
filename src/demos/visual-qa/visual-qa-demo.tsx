import { useState } from 'react'
import { Text, View } from 'react-native'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { setupVisualQaDb, listSessions } from './db'
import { IndexView } from './index-view'
import { IngestView } from './ingest-view'
import { getVisualQaModelReadiness } from './model-cache'
import { QaView } from './qa-view'
import { VisualQaQueryProvider, visualQaQueryKeys } from './query'
import type { DemoMode, VisualQaSession } from './types'

export function VisualQaDemo() {
  return (
    <VisualQaQueryProvider>
      <VisualQaDemoContent />
    </VisualQaQueryProvider>
  )
}

function VisualQaDemoContent() {
  const queryClient = useQueryClient()
  const [mode, setMode] = useState<DemoMode>('index')
  const [activeSession, setActiveSession] = useState<VisualQaSession | null>(null)
  const sessionsQuery = useQuery({
    queryKey: visualQaQueryKeys.sessions,
    queryFn: async () => {
      await setupVisualQaDb()
      return listSessions()
    },
  })
  const modelReadinessQuery = useQuery({
    queryKey: visualQaQueryKeys.modelReadiness,
    queryFn: getVisualQaModelReadiness,
  })

  function openIndex() {
    setActiveSession(null)
    setMode('index')
    void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.sessions })
  }

  if (sessionsQuery.error) {
    return (
      <View className='rounded-[28px] border border-border-subtle bg-panel-soft p-6'>
        <Text className='text-2xl font-bold text-ink'>Visual QA could not start</Text>
        <Text className='mt-3 text-lg leading-7 text-ink-muted'>
          {sessionsQuery.error instanceof Error
            ? sessionsQuery.error.message
            : 'Failed to initialize the demo database.'}
        </Text>
      </View>
    )
  }

  if (mode === 'ingest' && activeSession) {
    return (
      <IngestView
        session={activeSession}
        onClose={openIndex}
        onSessionReady={(session) => {
          setActiveSession(session)
          setMode('qa')
          void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.sessions })
        }}
      />
    )
  }

  if (mode === 'qa' && activeSession) {
    return <QaView session={activeSession} onClose={openIndex} />
  }

  return (
    <IndexView
      modelReadiness={modelReadinessQuery.data}
      modelsLoading={modelReadinessQuery.isLoading}
      sessions={sessionsQuery.data ?? []}
      onCreateSession={(session) => {
        setActiveSession(session)
        setMode('ingest')
        void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.sessions })
      }}
      onOpenSession={(session) => {
        setActiveSession(session)
        setMode('qa')
      }}
    />
  )
}
