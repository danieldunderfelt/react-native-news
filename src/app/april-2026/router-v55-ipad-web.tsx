import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Experimental SplitView support for iPad-style layouts',
  'Native toolbars and Liquid Glass on iOS',
  'Experimental SSR and data loaders',
  'expo-server makes server-side route code part of the Expo story',
]

const links: string[] = ['Router v55 article', 'SplitView docs', 'expo-server docs']

export default function RouterV55IpadWebSlide() {
  return (
    <NewsSlide
      eyebrow='Expo Router v55'
      title='iPad And Web Get Serious'
      subtitle='The router is growing beyond phone-shaped mobile apps.'
      kicker='Form factors'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
