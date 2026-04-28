import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Rozenite adds plug-and-play DevTools panels',
  'Storybook 8 modernizes React Native component workshops',
  'Quick Push makes push notification testing less annoying',
  'Expo skills and React Native Evals make AI-assisted RN work more measurable',
]

const links = [
  { label: 'Rozenite', url: 'https://github.com/callstackincubator/rozenite' },
  { label: 'Storybook 8', url: 'https://storybook.js.org/blog/react-native-storybook-8/' },
  { label: 'Quick Push', url: 'https://github.com/betomoedano/quick-push' },
  { label: 'Expo skills', url: 'https://github.com/expo/skills' },
  { label: 'React Native Evals', url: 'https://rn-evals.vercel.app/' },
]

export default function ToolingTeamWorkflowsSlide() {
  return (
    <NewsSlide
      eyebrow='Tooling'
      title='Tooling For Teams'
      subtitle='Not everything is AI. Some of the progress is plain workflow maturity.'
      kicker='Team workflows'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
