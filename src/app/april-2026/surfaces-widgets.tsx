import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'expo-widgets: iOS widgets and Live Activities through Expo UI',
  'Voltra: React components for iOS and Android widget-style surfaces',
  'Both reduce native extension ceremony',
  'Treat expo-widgets as alpha and iOS-focused today',
]

const links: string[] = ['Expo widgets docs', 'Voltra']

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
