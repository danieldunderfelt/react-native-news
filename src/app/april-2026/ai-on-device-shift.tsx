import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Modern devices ship OS-level AI models',
  'Local models reduce latency and protect private data',
  'App-specific tools can run without a network round trip',
  'Multimodal input makes phones an unusually good AI device',
]

const links: string[] = ['React Native AI']

export default function AiOnDeviceShiftSlide() {
  return (
    <NewsSlide
      eyebrow='On-Device AI'
      title='AI Moves Onto The Phone'
      subtitle='The most interesting shift is not chat UI. It is local capability.'
      kicker='Why now'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
