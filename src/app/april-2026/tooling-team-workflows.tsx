import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Rozenite adds plug-and-play DevTools panels',
  'Storybook 8 modernizes React Native component workshops',
  'Quick Push makes push notification testing less annoying',
  'Expo skills and React Native Evals make AI-assisted RN work more measurable',
]

const links: string[] = [
  'Rozenite',
  'Storybook 8',
  'Quick Push',
  'Expo skills',
  'React Native Evals',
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
