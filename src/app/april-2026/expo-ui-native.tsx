import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Platform-native controls can live inside a React Native app',
  'APIs move closer to SwiftUI and Material 3 conventions',
  'Compose adds more Material 3 components',
  'SwiftUI gains Markdown text and custom extensibility',
]

const links: string[] = ['SDK 55 Expo UI', 'SwiftUI docs', 'Compose docs']

export default function ExpoUiNativeSlide() {
  return (
    <NewsSlide
      eyebrow='Native UI'
      title='Expo UI: Platform UI From React'
      subtitle='Expo UI is the bridge into SwiftUI and Jetpack Compose.'
      kicker='Platform UI'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
