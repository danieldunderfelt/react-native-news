import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'React Native 0.83 and React 19.2',
  'React 19.2 brings Activity and useEffectEvent to React Native',
  'Legacy Architecture support removed',
  'Hermes bytecode diffing makes OTA updates much smaller',
  'Expo UI, widgets, Router v55, and server features arrive together',
]

const links = [{ label: 'Expo SDK 55 changelog', url: 'https://expo.dev/changelog/sdk-55' }]

export default function ExpoSdk55BaselineSlide() {
  return (
    <NewsSlide
      eyebrow='Expo SDK 55'
      title='Expo SDK 55: React 19.2 And Deeper Native Integration'
      subtitle='The newest Expo release pairs RN 0.83 with more platform-native app surfaces and infrastructure.'
      kicker='SDK 55'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
