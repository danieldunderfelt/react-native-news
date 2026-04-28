import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Expo UI expands across SwiftUI and Jetpack Compose',
  'expo-widgets alpha for iOS widgets and Live Activities',
  'expo-sqlite inspector and tagged SQL API',
  'expo-sharing receive-data support and expo-blur stable Android blur',
]

const links = [{ label: 'Expo SDK 55 changelog', url: 'https://expo.dev/changelog/sdk-55' }]

export default function ExpoSdk55HighlightsSlide() {
  return (
    <NewsSlide
      eyebrow='Expo SDK 55'
      title='SDK 55 Highlights'
      subtitle='Top new features in Expo SDK 55.'
      kicker='SDK 55'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
