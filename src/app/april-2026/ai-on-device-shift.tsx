import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Modern devices ship OS-level AI models',
  'Local models reduce latency and protect private data',
  'App-specific tools can run without a network round trip',
  'Multimodal input makes phones an unusually good AI device',
]

const links = [{ label: 'React Native AI', url: 'https://github.com/callstackincubator/ai' }]

export default function AiOnDeviceShiftSlide() {
  return (
    <NewsSlide
      eyebrow='On-Device AI'
      title='AI Moves Onto The Device'
      subtitle='Powerful local AI capabilities are already possible.'
      kicker='What is possible now'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
