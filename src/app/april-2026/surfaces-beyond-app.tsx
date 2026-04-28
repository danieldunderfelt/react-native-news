import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Home screen widgets for glanceable state',
  'Live Activities for in-progress events',
  'Dynamic Island and lock screen surfaces',
  'Share extensions and notification surfaces are becoming more Expo-friendly',
]

const links: string[] = ['Expo widgets article', 'SDK 55 sharing notes']

export default function SurfacesBeyondAppSlide() {
  return (
    <NewsSlide
      eyebrow='Auxiliary Surfaces'
      title='React Native Leaves The App Window'
      subtitle='The app is no longer the only place your UI lives.'
      kicker='Beyond the app'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
