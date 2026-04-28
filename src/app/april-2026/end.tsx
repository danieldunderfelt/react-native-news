import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'React Native Helsinki',
  'April 2026 news deck',
  'Source links in the slides',
  'Demo routes can be added after the basic deck is approved',
]

const links: string[] = []

export default function EndSlide() {
  return (
    <NewsSlide
      eyebrow='Thank You'
      title='Thank You'
      subtitle='Links, questions, and demos next.'
      kicker='Next'
      bullets={bullets}
      links={links}
      align='center'
    />
  )
}
