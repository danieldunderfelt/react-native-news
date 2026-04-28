import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'react-native-ease: lightweight declarative animations',
  'react-native-nano-icons: build-time icon fonts from SVG',
  'True Sheet 3.9: side sheets for tablets and iPad',
  'react-native-teleport: portals and native view re-parenting',
]

const links = [
  { label: 'Ease', url: 'https://github.com/AppAndFlow/react-native-ease' },
  { label: 'Nano Icons', url: 'https://github.com/software-mansion-labs/react-native-nano-icons' },
  { label: 'True Sheet', url: 'https://sheet.lodev09.com/blog/release-3-9' },
  { label: 'Teleport', url: 'https://kirillzyusko.github.io/react-native-teleport/blog/welcome' },
]

export default function VisualUiLibrariesSlide() {
  return (
    <NewsSlide
      eyebrow='Visual UI'
      title='UI libraries for better-looking apps'
      subtitle='Many new libraries are making it easier to ship distinctive, polished React Native apps without writing everything from scratch.'
      kicker='UI libraries'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
