import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'

import { setupVisualQaDb, listSessions } from './db'
import { IndexView } from './index-view'
import { IngestView } from './ingest-view'
import { QaView } from './qa-view'
import type { DemoMode, VisualQaSession } from './types'

export function VisualQaDemo() {
  const [mode, setMode] = useState<DemoMode>('index')
  const [sessions, setSessions] = useState<VisualQaSession[]>([])
  const [activeSession, setActiveSession] = useState<VisualQaSession | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function refreshSessions() {
    const nextSessions = await listSessions()
    setSessions(nextSessions)
  }

  useEffect(() => {
    let isMounted = true

    void (async () => {
      try {
        await setupVisualQaDb()
        const nextSessions = await listSessions()

        if (isMounted) {
          setSessions(nextSessions)
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to initialize the demo database.')
        }
      }
    })()

    return () => {
      isMounted = false
    }
  }, [])

  function openIndex() {
    setActiveSession(null)
    setMode('index')
    void refreshSessions()
  }

  if (error) {
    return (
      <View className='rounded-[28px] border border-border-subtle bg-panel-soft p-6'>
        <Text className='text-2xl font-bold text-ink'>Visual QA could not start</Text>
        <Text className='mt-3 text-lg leading-7 text-ink-muted'>{error}</Text>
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
          void refreshSessions()
        }}
      />
    )
  }

  if (mode === 'qa' && activeSession) {
    return <QaView session={activeSession} onClose={openIndex} />
  }

  return (
    <IndexView
      sessions={sessions}
      onCreateSession={(session) => {
        setActiveSession(session)
        setMode('ingest')
      }}
      onOpenSession={(session) => {
        setActiveSession(session)
        setMode('qa')
      }}
    />
  )
}
