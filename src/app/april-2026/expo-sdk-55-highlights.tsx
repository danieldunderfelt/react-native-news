import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Expo UI expands across SwiftUI and Jetpack Compose',
  'expo-widgets alpha for iOS widgets and Live Activities',
  'expo-sqlite inspector and tagged SQL API',
  'expo-sharing receive-data support and expo-blur stable Android blur',
  'create-expo-module non-interactive mode helps CI and agents',
]

const links: string[] = ['Expo SDK 55 changelog']

export default function ExpoSdk55HighlightsSlide() {
  return (
    <NewsSlide
      eyebrow='Expo SDK 55'
      title='SDK 55 Highlights To Remember'
      subtitle='A quick pass through the other app-facing changes.'
      kicker='Also notable'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
