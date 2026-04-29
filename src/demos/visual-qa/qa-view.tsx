import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native'
import { withUniwind } from 'uniwind'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Button, ButtonText } from '@/components/ui/button'

import { answerQuestion, createRetrievalQuery } from './ai'
import { addMessage, listMessages, listRecords } from './db'
import { retrieveQuestionContext } from './rag'
import { visualQaQueryKeys } from './query'
import type { RetrievalHit, VisualQaSession } from './types'

const StyledScrollView = withUniwind(ScrollView)
const StyledKeyboardAvoidingView = withUniwind(KeyboardAvoidingView)

type QaViewProps = {
  session: VisualQaSession
  onClose: () => void
}

export function QaView({ session, onClose }: QaViewProps) {
  const queryClient = useQueryClient()
  const [hits, setHits] = useState<RetrievalHit[]>([])
  const [question, setQuestion] = useState('')
  const messagesQuery = useQuery({
    queryKey: visualQaQueryKeys.messages(session.id),
    queryFn: () => listMessages(session.id),
  })
  const recordsQuery = useQuery({
    queryKey: visualQaQueryKeys.records(session.id),
    queryFn: () => listRecords(session.id),
  })
  const askQuestionMutation = useMutation({
    mutationFn: async (content: string) => {
      const existingMessages = messagesQuery.data ?? []
      const userMessage = await addMessage(session.id, 'user', content)
      const searchQuery = await createRetrievalQuery(content)
      const retrieval = await retrieveQuestionContext(session, searchQuery)
      const answer = await answerQuestion({
        session,
        messages: [...existingMessages, userMessage],
        question: content,
        retrieval,
      })
      const assistantMessage = await addMessage(session.id, 'assistant', answer)

      return { assistantMessage, hits: retrieval.vectorHits, userMessage }
    },
    onMutate: () => {
      setQuestion('')
    },
    onSuccess: (result) => {
      setHits(result.hits)
      queryClient.setQueryData(visualQaQueryKeys.messages(session.id), [
        ...(messagesQuery.data ?? []),
        result.userMessage,
        result.assistantMessage,
      ])
      void queryClient.invalidateQueries({ queryKey: visualQaQueryKeys.messages(session.id) })
    },
  })

  const messages = messagesQuery.data ?? []
  const records = recordsQuery.data ?? []
  const isThinking = askQuestionMutation.isPending

  function askQuestion() {
    const trimmed = question.trim()

    if (!trimmed || isThinking) {
      return
    }

    askQuestionMutation.mutate(trimmed)
  }

  return (
    <StyledKeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className='flex-1 gap-6 relative'
      keyboardVerticalOffset={100}>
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

      <View className='min-h-0 flex-1 flex-row gap-12'>
        <StyledScrollView
          className='min-h-0 flex-1 gap-5 rounded-[28px] overflow-hidden'
          contentContainerClassName='gap-8 pb-6'
          showsVerticalScrollIndicator={false}>
          {messages.length ? (
            messages.map((message) => (
              <View
                key={message.id}
                className={
                  message.role === 'user'
                    ? 'max-w-[560px] self-end rounded-[28px] border border-border-subtle bg-ink px-6 py-4'
                    : 'max-w-[700px] self-start rounded-[28px] border border-border-subtle bg-panel-soft px-6 py-4'
                }>
                <Text
                  className={
                    message.role === 'user'
                      ? 'mb-1 text-xs font-bold uppercase tracking-[2px] text-canvas'
                      : 'mb-1 text-xs font-bold uppercase tracking-[2px] text-mint'
                  }>
                  {message.role === 'user' ? 'You' : 'Assistant'}
                </Text>
                <Text
                  className={
                    message.role === 'user'
                      ? 'text-right text-2xl font-bold leading-9 text-canvas'
                      : 'text-2xl leading-9 text-ink'
                  }>
                  {message.content}
                </Text>
              </View>
            ))
          ) : (
            <Text className='max-w-[640px] text-2xl leading-9 text-ink-muted'>
              Try "list all people", "is there a laptop?", "where is the red shirt?", or "how many
              people with red shirts are there?"
            </Text>
          )}
        </StyledScrollView>

        <View className='min-h-0 w-80 gap-3'>
          <Text className='text-sm font-bold uppercase tracking-[3px] text-accent-soft'>
            Retrieved context
          </Text>
          {hits.length ? (
            hits.map((hit) => (
              <View
                key={hit.id}
                className='rounded-3xl border border-border-subtle bg-panel px-4 py-3'>
                <Text className='text-base font-bold text-ink'>{hit.displayName ?? hit.label}</Text>
                <Text className='mt-1 text-sm leading-5 text-ink-muted'>{hit.document}</Text>
              </View>
            ))
          ) : (
            <Text className='text-lg leading-7 text-ink-muted'>
              Nearest vector hits appear here after each question. The model rewrites your question
              into one semantic search query, then answers from those retrieved records.
            </Text>
          )}
        </View>
      </View>

      <View className='flex-row items-center gap-3 pb-2'>
        <TextInput
          className='min-h-14 flex-1 rounded-full border border-border-subtle bg-panel-soft px-5 text-xl text-ink'
          onChangeText={setQuestion}
          onSubmitEditing={askQuestion}
          placeholder='Ask about the session...'
          placeholderTextColor='#80798e'
          value={question}
        />
        <Button disabled={isThinking} onPress={askQuestion}>
          <ButtonText>{isThinking ? 'Thinking...' : 'Ask'}</ButtonText>
        </Button>
      </View>
    </StyledKeyboardAvoidingView>
  )
}
