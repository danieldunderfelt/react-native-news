import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

export const visualQaQueryKeys = {
  modelReadiness: ['visual-qa', 'model-readiness'] as const,
  sessions: ['visual-qa', 'sessions'] as const,
  records: (sessionId: string) => ['visual-qa', 'records', sessionId] as const,
  messages: (sessionId: string) => ['visual-qa', 'messages', sessionId] as const,
}

export function VisualQaQueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5_000,
          },
        },
      }),
  )

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
