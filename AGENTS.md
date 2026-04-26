## Learned User Preferences
- Prefer Uniwind utility classes for presentation UI; do not use `StyleSheet` for styling.
- Keep slide design simple and elegant, with minimal boxes/cards and no translucent text.
- Avoid redundant wrapper `View` elements; only nest views when needed for layout, styling, touch handling, or component boundaries.
- Use `scheduleOnRN` from `react-native-worklets` for worklet-to-RN scheduling; do not use deprecated `runOnUI`.
- Use shared, uniform presentation components for informational slides; reserve one-off implementations for slides that demo a specific library, API, interaction, animation, or technique.

## Learned Workspace Facts
- This is an Expo Router tablet-oriented presentation app for a React Native news talk.
- Slides are slug-named routes in `src/app`, and slide order is controlled by `slideRoutes` rather than numbered filenames.
- `SlideFrame` provides the shared slide frame, typography, and navigation behavior for ordinary slides.
- Slide navigation is intentionally constrained to the bottom edge so slide content can remain interactive.
- The default slide content area should support scrolling so slides can include more content.
