import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'React Native 0.83 and React 19.2',
  'Legacy Architecture support removed',
  'New SDK package versioning: expo-camera@55, expo-sqlite@55, etc.',
  'Expo UI, widgets, Router v55, and server features arrive together',
]

const links: string[] = ['Expo SDK 55 changelog']

export default function ExpoSdk55BaselineSlide() {
  return (
    <NewsSlide
      eyebrow='Expo SDK 55'
      title='Expo SDK 55: The New Baseline'
      subtitle='Expo SDK 55 is where React 19.2 and RN 0.83 become the stable app baseline.'
      kicker='Stable baseline'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
