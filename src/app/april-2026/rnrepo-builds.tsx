import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Prebuilt artifacts for popular React Native libraries',
  'Gradle plugin, Expo config plugin, and iOS beta support',
  'Falls back to source builds when an artifact is unavailable',
  'Target: less native compilation in local and CI builds',
]

const links = [
  { label: 'RNRepo', url: 'https://rnrepo.org/' },
  { label: 'RNRepo GitHub', url: 'https://github.com/software-mansion/rnrepo' },
]

export default function RnrepoBuildsSlide() {
  return (
    <NewsSlide
      eyebrow='Build Infrastructure'
      title='RNRepo: Prebuilt Native Dependencies'
      subtitle='Increasing build speed for New Architecture apps.'
      kicker='Builds'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
