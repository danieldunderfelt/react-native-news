import { SlideFrame } from '@/components/presentation/slide-frame'
import { VisualQaDemo } from '@/demos/visual-qa/visual-qa-demo'

export default function AiVisualQaDemoSlide() {
  return (
    <SlideFrame eyebrow='AI Demo' scrollable={false}>
      <VisualQaDemo />
    </SlideFrame>
  )
}
