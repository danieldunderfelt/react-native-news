import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Platform-native controls can live inside a React Native app',
  'APIs move closer to SwiftUI and Material 3 conventions',
  'Compose adds more Material 3 components',
  'SwiftUI gains Markdown text and custom extensibility',
]

const links = [
  { label: 'SDK 55 Expo UI', url: 'https://expo.dev/changelog/sdk-55' },
  { label: 'SwiftUI docs', url: 'https://docs.expo.dev/versions/v55.0.0/sdk/ui/swift-ui/' },
  { label: 'Compose docs', url: 'https://docs.expo.dev/versions/v55.0.0/sdk/ui/jetpack-compose/' },
]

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
