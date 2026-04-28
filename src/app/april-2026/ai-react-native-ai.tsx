import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'On-device LLM execution for React Native',
  'Vercel AI SDK compatibility',
  'Swap local, OS-level, and cloud providers behind one app surface',
  'Use cloud only when the task needs it',
]

const links: string[] = ['callstackincubator/ai', 'Callstack AI tutorials']

export default function AiReactNativeAiSlide() {
  return (
    <NewsSlide
      eyebrow='On-Device AI'
      title='React Native AI: One App API For Models'
      subtitle='The developer experience is moving toward provider-style AI APIs.'
      kicker='App API'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
