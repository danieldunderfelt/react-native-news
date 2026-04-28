import { useEffect, useState } from 'react'
import { Text, TextInput, View } from 'react-native'

import { Button, ButtonText } from '@/components/ui/button'

import { answerQuestion } from './ai'
import { addMessage, listMessages, listRecords } from './db'
import { searchSession } from './rag'
import type { ChatMessage, RetrievalHit, VisualQaRecord, VisualQaSession } from './types'

type QaViewProps = {
  session: VisualQaSession
  onClose: () => void
}

export function QaView({ session, onClose }: QaViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [records, setRecords] = useState<VisualQaRecord[]>([])
  const [hits, setHits] = useState<RetrievalHit[]>([])
  const [question, setQuestion] = useState('What did you notice?')
  const [isThinking, setIsThinking] = useState(false)

  useEffect(() => {
    let isMounted = true

    void (async () => {
      const [storedMessages, storedRecords] = await Promise.all([
        listMessages(session.id),
        listRecords(session.id),
      ])

      if (isMounted) {
        setMessages(storedMessages)
        setRecords(storedRecords)
      }
    })()

    return () => {
      isMounted = false
    }
  }, [session.id])

  async function askQuestion() {
    const trimmed = question.trim()

    if (!trimmed || isThinking) {
      return
    }

    setIsThinking(true)
    setQuestion('')
    const userMessage = await addMessage(session.id, 'user', trimmed)
    setMessages((current) => [...current, userMessage])

    const nextHits = await searchSession(session, trimmed)
    setHits(nextHits)
    const answer = await answerQuestion({
      session,
      messages: [...messages, userMessage],
      question: trimmed,
      hits: nextHits,
    })
    const assistantMessage = await addMessage(session.id, 'assistant', answer)
    setMessages((current) => [...current, assistantMessage])
    setIsThinking(false)
  }

  return (
    <View className='gap-5'>
      <View className='flex-row items-center justify-between'>
        <View>
          <Text className='text-lg font-bold uppercase tracking-[3px] text-mint'>Visual QA</Text>
          <Text className='mt-2 text-4xl font-black tracking-[-1px] text-ink'>{session.title}</Text>
          <Text className='mt-2 text-lg leading-7 text-ink-muted'>
            {records.length || session.recordCount} embedded records in this local session.
          </Text>
        </View>
        <Button variant='ghost' onPress={onClose}>
          <ButtonText variant='ghost'>Close</ButtonText>
        </Button>
      </View>

      <View className='flex-row gap-5'>
        <View className='min-h-[430px] flex-1 gap-3 rounded-[28px] border border-border-subtle bg-panel-soft p-5'>
          <Text className='text-sm font-bold uppercase tracking-[3px] text-accent-soft'>Chat</Text>
          <View className='max-h-[300px] gap-3'>
            {messages.length ? (
              messages.map((message) => (
                <View
                  key={message.id}
                  className={
                    message.role === 'user'
                      ? 'self-end rounded-3xl bg-ink px-5 py-3'
                      : 'self-start rounded-3xl border border-border-subtle bg-panel px-5 py-3'
                  }>
                  <Text
                    className={
                      message.role === 'user'
                        ? 'max-w-[540px] text-lg leading-7 text-canvas'
                        : 'max-w-[640px] text-lg leading-7 text-ink'
                    }>
                    {message.content}
                  </Text>
                </View>
              ))
            ) : (
              <Text className='rounded-3xl border border-border-subtle bg-panel px-5 py-4 text-lg leading-7 text-ink-muted'>
                Ask a question about the scanned subjects or anything stored in this session.
              </Text>
            )}
          </View>

          <View className='mt-auto flex-row gap-3'>
            <TextInput
              className='min-h-14 flex-1 rounded-full border border-border-subtle bg-panel px-5 text-lg text-ink'
              onChangeText={setQuestion}
              onSubmitEditing={() => void askQuestion()}
              placeholder='Ask about the session...'
              placeholderTextColor='#80798e'
              value={question}
            />
            <Button disabled={isThinking} onPress={() => void askQuestion()}>
              <ButtonText>{isThinking ? 'Thinking...' : 'Ask'}</ButtonText>
            </Button>
          </View>
        </View>

        <View className='w-80 gap-3 rounded-[28px] border border-border-subtle bg-panel-soft p-5'>
          <Text className='text-sm font-bold uppercase tracking-[3px] text-accent-soft'>
            Retrieved context
          </Text>
          {hits.length ? (
            hits.map((hit) => (
              <View key={hit.id} className='rounded-3xl border border-border-subtle bg-panel px-4 py-3'>
                <Text className='text-base font-bold text-ink'>{hit.displayName ?? hit.label}</Text>
                <Text className='mt-1 text-sm leading-5 text-ink-muted'>{hit.document}</Text>
              </View>
            ))
          ) : (
            <Text className='text-lg leading-7 text-ink-muted'>
              Top matching embedded records appear here after each question.
            </Text>
          )}
        </View>
      </View>
    </View>
  )
}
