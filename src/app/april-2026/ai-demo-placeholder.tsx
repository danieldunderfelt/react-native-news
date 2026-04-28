import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Camera or image input',
  'Local model or OS-level model',
  'Optional local RAG context from SQLite',
  'Output as structured app behavior, not just chat text',
]

const links: string[] = []

export default function AiDemoPlaceholderSlide() {
  return (
    <NewsSlide
      eyebrow='AI Demo'
      title='Demo: Local, Multimodal, Useful'
      subtitle='This first pass only reserves the demo slide; the implementation comes later.'
      kicker='Demo shape'
      bullets={bullets}
      links={links}
      align='center'
    />
  )
}
