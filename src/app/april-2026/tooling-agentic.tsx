import { NewsSlide } from '@/components/presentation/news-slide'

const bullets = [
  'Metro MCP connects agents to Metro and the app runtime',
  'Argent controls, debugs, and profiles the iOS Simulator',
  'SimCam gives camera apps deterministic simulator input',
  'Expo MCP can query builds, workflows, and TestFlight reports',
]

const links: string[] = ['Metro MCP', 'Argent', 'SimCam', 'Expo MCP']

export default function ToolingAgenticSlide() {
  return (
    <NewsSlide
      eyebrow='Tooling'
      title='Tooling Goes Agentic'
      subtitle='AI agents become more useful when they can see the running app.'
      kicker='Agentic loop'
      bullets={bullets}
      links={links}
      align='start'
    />
  )
}
