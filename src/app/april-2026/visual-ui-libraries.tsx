import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'react-native-ease: lightweight declarative animations',
  'react-native-nano-icons: build-time icon fonts from SVG',
  'True Sheet 3.9: side sheets for tablets and iPad',
  'react-native-teleport: portals and native view re-parenting',
]

const links: string[] = ['Ease', 'Nano Icons', 'True Sheet', 'Teleport']

export default function VisualUiLibrariesSlide() {
  return (
    <NewsSlide
      eyebrow='Visual UI'
      title='The Library Wave'
      subtitle='A fast lightning round of tools that change what the app can look like.'
      kicker='Library wave'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
