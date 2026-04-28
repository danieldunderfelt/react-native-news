import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { Button, ButtonText } from '@/components/ui/button'

import { createSession } from './db'
import { readableLabel } from './labels'
import { visualQaQueryKeys } from './query'
import type { VisualQaSession } from './types'

type IndexViewProps = {
  sessions: VisualQaSession[]
  onCreateSession: (session: VisualQaSession) => void
  onOpenSession: (session: VisualQaSession) => void
}

export function IndexView({ sessions, onCreateSession, onOpenSession }: IndexViewProps) {
  const queryClient = useQueryClient()
  const [prompt, setPrompt] = useState('')
  const createSessionMutation = useMutation({
    mutationFn: createSession,
    onSuccess: (session) => {
      void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.sessions })
      onCreateSession(session)
    },
  })

  function startSession() {
    if (createSessionMutation.isPending) {
      return
    }

    createSessionMutation.mutate(prompt)
  }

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
              <Pressable
                key={session.id}
                className='rounded-3xl border border-border-subtle bg-panel px-5 py-4'
                onPress={() => onOpenSession({ ...session, status: 'ready' })}>
                <Text className='text-xl font-bold text-ink'>{session.title}</Text>
                <Text className='mt-1 text-sm leading-5 text-ink-muted'>
                  {session.recordCount} records ·{' '}
                  {session.targetLabels.map(readableLabel).join(', ')}
                </Text>
              </Pressable>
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
          <Button disabled={createSessionMutation.isPending} onPress={startSession}>
            <ButtonText>
              {createSessionMutation.isPending ? 'Starting...' : 'Start visual scan'}
            </ButtonText>
          </Button>
        </View>
      </View>
    </View>
  )
}
