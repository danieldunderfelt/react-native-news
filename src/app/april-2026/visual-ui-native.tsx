import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Liquid Glass through Router toolbars and sheets',
  'Native blur on Android through expo-blur',
  'Native tabs and dynamic platform colors',
  'Apple zoom transitions for route-level motion',
]

const links = [
  {
    label: 'Router v55 article',
    url: 'https://expo.dev/blog/expo-router-v55-more-native-navigation-more-powerful-web',
  },
  { label: 'SDK 55 changelog', url: 'https://expo.dev/changelog/sdk-55' },
]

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
