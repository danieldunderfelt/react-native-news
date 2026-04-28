import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Legend List for high-performance lists',
  'Nitro-powered libraries for faster native boundaries',
  'React Native Boost for conservative build-time optimizations',
  'Unistyles 3 selective updates show styling can also be performance work',
]

const links = [
  { label: 'Legend List', url: 'https://github.com/LegendApp/legend-list' },
  { label: 'Nitro Vector', url: 'https://github.com/gideon-del/react-native-nitro-vector' },
  { label: 'React Native Boost', url: 'https://react-native-boost.oss.kuatsu.de/' },
  {
    label: 'Unistyles 3.0',
    url: 'https://www.reactnativecrossroads.com/posts/introducing-unistyles-3/',
  },
]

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
