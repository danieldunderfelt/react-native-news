## Learned User Preferences

- Prefer Uniwind utility classes for presentation UI; do not use `StyleSheet` for styling.
- Keep slide design simple and elegant, with minimal boxes/cards and no translucent text.
- Avoid redundant wrapper `View` elements; only nest views when needed for layout, styling, touch handling, or component boundaries.
- Use `scheduleOnRN` from `react-native-worklets` for worklet-to-RN scheduling; do not use deprecated `runOnUI`.
- Use shared, uniform presentation components for informational slides; reserve one-off implementations for slides that demo a specific library, API, interaction, animation, or technique.
- Use Bun for package management in this project.

## Learned Workspace Facts

- This is an Expo Router tablet-oriented presentation app for a React Native news talk.
- Presentations are grouped by edition route folders, e.g. `src/app/april-2026`, and each edition has slug-named slide routes.
- Edition metadata and slide order live in `src/presentation/slides.ts`.
- Do not put non-route helpers in `src/app`; Expo Router treats files there as routes.
- The root index route is a landing page that links to the first slide of each edition; it must not use slide navigation.
- `SlideFrame` provides the shared slide frame, typography, and navigation behavior for ordinary slides.
- Slide navigation is intentionally constrained to the bottom edge and only moves within the current edition so slide content can remain interactive.
- The default slide content area should support scrolling so slides can include more content.
- The April 2026 Visual QA demo route is `src/app/april-2026/ai-visual-qa-demo.tsx`, with demo-specific code scoped to `src/demos/visual-qa`.
