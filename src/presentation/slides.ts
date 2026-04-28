export const presentations = [
  {
    slug: 'april-2026',
    title: 'React Native News: April 2026',
    eyebrow: 'Monthly edition',
    description: 'Expo 55, React 19, and the current shape of React Native app development.',
    slides: [
      'react-native-today',
      'rn-release-train',
      'expo-sdk-55-baseline',
      'expo-update-size',
      'expo-sdk-55-highlights',
      'router-v55-native',
      'router-v55-ipad-web',
      'rnrepo-builds',
      'ai-on-device-shift',
      'ai-react-native-ai',
      'ai-executorch-vision',
      'ai-rag',
      'ai-visioncamera',
      'ai-demo-placeholder',
      'surfaces-beyond-app',
      'surfaces-widgets',
      'expo-ui-native',
      'visual-ui-native',
      'visual-ui-libraries',
      'ui-performance-libraries',
      'tooling-agentic',
      'tooling-team-workflows',
      'summary',
      'end',
    ],
  },
] as const

export type Presentation = (typeof presentations)[number]
export type PresentationSlug = Presentation['slug']
export type SlideRoute = Presentation['slides'][number]

export function getPresentation(slug: string) {
  return presentations.find((presentation) => presentation.slug === slug)
}

export function getFirstSlideHref(presentation: Presentation) {
  return `/${presentation.slug}/${presentation.slides[0]}` as const
}

export const presentationScreens = presentations.flatMap((presentation) =>
  presentation.slides.map((slide) => `${presentation.slug}/${slide}`),
)
