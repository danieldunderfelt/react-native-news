import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Run LLMs and other models fully on device',
  'v0.8 adds VisionCamera frame-processing hooks',
  'Vision-language models can accept image inputs',
  'Whisper gets faster and gains timestamps',
]

const links: string[] = ['ExecuTorch v0.8', 'VisionCamera integration docs']

export default function AiExecutorchVisionSlide() {
  return (
    <NewsSlide
      eyebrow='On-Device AI'
      title='ExecuTorch And VisionCamera: Multimodal Apps'
      subtitle='ExecuTorch brings serious local inference closer to app code.'
      kicker='Models'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
