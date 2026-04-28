import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  '0.83, Dec 2025: React 19.2 and RN DevTools Network + Performance',
  '0.84, Feb 2026: Hermes V1 default and precompiled iOS binaries',
  '0.85, Apr 2026: shared animation backend for Animated and Reanimated',
  'SDK 55 ships RN 0.83; RN 0.85 is the next Expo SDK story',
]

const links = [
  { label: 'RN 0.83', url: 'https://reactnative.dev/blog/2025/12/10/react-native-0.83' },
  { label: 'RN 0.84', url: 'https://reactnative.dev/blog/2026/02/11/react-native-0.84' },
  { label: 'RN 0.85', url: 'https://reactnative.dev/blog/2026/04/07/react-native-0.85' },
]

export default function RnReleaseTrainSlide() {
  return (
    <NewsSlide
      eyebrow='React Native Releases'
      title='React Native 0.83-0.85: The Direction'
      subtitle='Three releases show the current platform priorities.'
      kicker='Release train'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
