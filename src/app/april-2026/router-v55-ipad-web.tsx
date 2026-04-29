import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Experimental SplitView support for iPad-style layouts',
  'Native toolbars and Liquid Glass on iOS',
  'Experimental SSR and data loaders for web',
  'expo-server enables server-side actions',
]

const links = [
  {
    label: 'Router v55 article',
    url: 'https://expo.dev/blog/expo-router-v55-more-native-navigation-more-powerful-web',
  },
  { label: 'SplitView docs', url: 'https://docs.expo.dev/versions/v55.0.0/sdk/router-split-view/' },
  { label: 'expo-server docs', url: 'https://docs.expo.dev/versions/v55.0.0/sdk/server/' },
]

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
