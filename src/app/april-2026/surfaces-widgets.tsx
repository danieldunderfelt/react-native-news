import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'expo-widgets: iOS widgets and Live Activities through Expo UI',
  'Voltra: React components for iOS and Android widget-style surfaces',
  'Both reduce native extension ceremony',
  'Treat expo-widgets as alpha and iOS-focused today',
]

const links = [
  { label: 'Expo widgets docs', url: 'https://docs.expo.dev/versions/v55.0.0/sdk/widgets/' },
  { label: 'Voltra', url: 'https://www.use-voltra.dev/' },
]

export default function SurfacesWidgetsSlide() {
  return (
    <NewsSlide
      eyebrow='Auxiliary Surfaces'
      title='expo-widgets And Voltra'
      subtitle='Two approaches to React-authored native auxiliary surfaces.'
      kicker='Widgets'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
