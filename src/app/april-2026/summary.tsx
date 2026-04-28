import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Runtime: Hermes, DevTools, animation backend',
  'Platform: Router, Expo UI, widgets, app surfaces',
  'Operations: bytecode diffing, RNRepo, better team tooling',
  'Frontier: local AI, camera, RAG, and agents',
]

const links: string[] = []

export default function SummarySlide() {
  return (
    <NewsSlide
      eyebrow='Wrap Up'
      title='The Through-Line'
      subtitle='React Native in 2026 is less JavaScript pretending to be native and more React orchestrating native systems.'
      kicker='Summary'
      bullets={bullets}
      links={links}
      align='center'
    />
  )
}
