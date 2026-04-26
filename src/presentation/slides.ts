export const presentations = [
  {
    slug: 'april-2026',
    title: 'React Native News: April 2026',
    eyebrow: 'Monthly edition',
    description: 'Expo 55, React 19, and the current shape of React Native app development.',
    slides: ['react-native-today', 'the-runtime-story'],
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
