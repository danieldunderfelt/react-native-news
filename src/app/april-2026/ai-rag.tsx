import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Split documents into chunks',
  'Embed chunks locally',
  'Store vectors in SQLite / op-sqlite',
  'Retrieve context and generate with a local or trusted model',
]

const links: string[] = ['React Native RAG', 'React Native RAG GitHub']

export default function AiRagSlide() {
  return (
    <NewsSlide
      eyebrow='On-Device AI'
      title='Local RAG: Private Knowledge On Device'
      subtitle='RAG can be a mobile feature, not only a server architecture.'
      kicker='Knowledge'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
