import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  '0.83: React 19.2, RN DevTools Network and Performance panels',
  '0.84: Hermes V1 default and precompiled iOS binaries',
  '0.85: shared animation backend for Animated and Reanimated',
  'SDK 55 ships RN 0.83; RN 0.85 is the next Expo SDK story',
]

const links: string[] = ['RN 0.83', 'RN 0.84', 'RN 0.85']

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
