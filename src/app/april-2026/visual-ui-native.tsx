import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Liquid Glass through Router toolbars and sheets',
  'Native blur on Android through expo-blur',
  'Native tabs and dynamic platform colors',
  'Apple zoom transitions for route-level motion',
]

const links: string[] = ['Router v55 article', 'SDK 55 changelog']

export default function VisualUiNativeSlide() {
  return (
    <NewsSlide
      eyebrow='Visual UI'
      title='Platform Polish Is Back'
      subtitle='Visual polish is increasingly coming from native platform primitives.'
      kicker='Polish'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
