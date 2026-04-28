import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Legend List for high-performance lists',
  'Nitro-powered libraries for faster native boundaries',
  'React Native Boost for conservative build-time optimizations',
  'Unistyles 3 selective updates show styling can also be performance work',
]

const links: string[] = ['Legend List', 'Nitro Vector', 'React Native Boost', 'Unistyles 3.0']

export default function UiPerformanceLibrariesSlide() {
  return (
    <NewsSlide
      eyebrow='UI Performance'
      title='Practical Tools'
      subtitle='The performance story is increasingly specialized.'
      kicker='Performance'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
