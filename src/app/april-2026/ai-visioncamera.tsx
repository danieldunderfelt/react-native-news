import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Rewritten on Nitro Modules',
  'Constraints API replaces fragile format guessing',
  'In-memory photos and modular outputs',
  'GPU resizer and frame outputs make ML pipelines faster',
]

const links: string[] = ['VisionCamera V5 article']

export default function AiVisioncameraSlide() {
  return (
    <NewsSlide
      eyebrow='On-Device AI'
      title='VisionCamera V5: The Camera As An AI Sensor'
      subtitle='Camera input is becoming a first-class AI pipeline.'
      kicker='Camera'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
