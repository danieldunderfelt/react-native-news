import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Hermes bytecode diffing for EAS Update and expo-updates',
  'Around 75% reduction in Hermes bytecode and JS download time',
  'Better update adoption within the same bandwidth budget',
  'A small release-engine detail with a big user-facing impact',
]

const links: string[] = ['SDK 55 changelog', 'EAS Update bundle diffing']

export default function ExpoUpdateSizeSlide() {
  return (
    <NewsSlide
      eyebrow='Expo SDK 55'
      title='Smaller Updates, Faster Adoption'
      subtitle='OTA updates get much more efficient for Hermes apps.'
      kicker='Updates'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
