import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Expo SDK 55: React 19.2 and deeper native integration',
  'React Native 0.83 to 0.85 shows the platform direction',
  'Native UI, widgets, and router APIs expand the app surface',
  'On-device AI becomes practical for real products',
]

const links: [] = []

export default function ReactNativeTodaySlide() {
  return (
    <NewsSlide
      eyebrow='React Native News'
      title='React Native News: April 2026'
      subtitle='React Native is becoming more native, more operationally mature, and more AI-enabled.'
      kicker='Tonight'
      bullets={bullets}
      links={links}
      align='center'
    />
  )
}
