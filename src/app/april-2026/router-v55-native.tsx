import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'New Stack API with declarative headers, title, search, and toolbar',
  'Native Tabs with platform icons and dynamic colors',
  'Apple zoom transitions for route links',
  'Synchronous layout updates reduce navigation jumps',
]

const links: string[] = ['Expo Router v55 article']

export default function RouterV55NativeSlide() {
  return (
    <NewsSlide
      eyebrow='Expo Router v55'
      title='Native Navigation From Routes'
      subtitle='Routing becomes a place to compose native navigation UI.'
      kicker='Navigation'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
