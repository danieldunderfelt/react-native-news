# April 2026 React Native News Topic Plan

This is a planning outline for an April 2026 React Native news deck, aiming for roughly ten slides. The through-line is that React Native is becoming more native, more operationally mature, and more AI-enabled, while Expo is turning more of that platform surface into practical app-building APIs.

Some source pages are product landing pages or social links rather than detailed release notes. Those are marked as source-only or context where the details should be verified again before writing final slides.

## 1. React Native 0.83 to 0.85: Runtime, Tooling, And The New Baseline

Suggested slide angle/title: "React Native's 2026 Release Train"

Why it matters: React Native has moved from New Architecture adoption into cleanup and acceleration. The key story is React 19.2 in 0.83, Hermes V1 and precompiled iOS binaries in 0.84, and the shared animation backend plus DevTools/Metro improvements in 0.85.

Inclusion priority: High.

Sources:

- [React Native 0.83: React 19.2, new DevTools features, no breaking changes](https://reactnative.dev/blog/2025/12/10/react-native-0.83)
- [React Native 0.84: Hermes V1 by default](https://reactnative.dev/blog/2026/02/11/react-native-0.84)
- [React Native 0.85: new animation backend, new Jest preset package](https://reactnative.dev/blog/2026/04/07/react-native-0.85)

Exclusions/notes: RN 0.84 and 0.85 are not the Expo SDK 55 stable baseline. SDK 55 ships RN 0.83, while SDK 56 is expected to pick up RN 0.85. Keep this slide as the broader RN roadmap rather than implying every feature is available in the current Expo stable app.

Demo idea/feasibility: Mostly source/demo-video material. DevTools Network/Performance panels are demoable on a running app. The new animation backend is not a great live iPad demo unless the deck is upgraded to the matching RN/Expo canary and the feature flag path is verified.

## 2. Expo SDK 55: A New Native-First Expo Baseline

Suggested slide angle/title: "SDK 55 Makes Development Builds The Default Story"

Why it matters: SDK 55 ships React Native 0.83 and React 19.2, drops Legacy Architecture support, introduces the new SDK package versioning scheme, adds Hermes bytecode diffing for EAS Update, and pushes developers further toward development builds instead of relying on Expo Go.

Inclusion priority: High.

Sources:

- [Expo SDK 55 changelog](https://expo.dev/changelog/sdk-55)
- [Expo skills repository](https://github.com/expo/skills)
- [Expo Series B funding post](https://expo.dev/blog/what-expo-s-series-b-funding-means-for-you)

Exclusions/notes: The funding post is useful framing for "Expo is investing in AI and developer infrastructure", but it is not a technical slide by itself. Expo skills are best treated as tooling context unless there is a concrete demo.

Demo idea/feasibility: Good for a short "what changed for app developers" slide. Hermes bytecode diffing and EAS Update details are source-only unless there is an existing project/update dashboard to show. The Expo skills repo can be mentioned as a quick screenshot or QR link.

## 3. Expo Router v55: Native Navigation And iPad Shapes

Suggested slide angle/title: "Router Gets More Native"

Why it matters: Expo Router v55 brings a new Stack API, native tabs, toolbars, platform colors, Apple zoom transitions, experimental split view, and web server features. For this iPad presentation app, split view, native tabs, and toolbars are the most audience-visible parts.

Inclusion priority: High.

Sources:

- [Expo Router v55: more native navigation, more powerful web](https://expo.dev/blog/expo-router-v55-more-native-navigation-more-powerful-web)
- [Expo SDK 55 changelog](https://expo.dev/changelog/sdk-55)

Exclusions/notes: The SSR/data loader and `expo-server` parts are important for Expo web, but likely less relevant for an iPad news deck unless there is time for a "Expo is not only mobile anymore" aside.

Demo idea/feasibility: Highly demoable on iPad if a small future slide route is built with split view, native tabs, or the Apple zoom transition. Toolbars and split view are especially relevant to tablet form factors.

## 4. Brownfield And Build Infrastructure: Expo Brownfield Meets RNRepo

Suggested slide angle/title: "React Native As A Native App Ingredient"

Why it matters: Expo Brownfield makes Expo/RN easier to embed into existing native apps, while RNRepo attacks native build time by substituting prebuilt artifacts for common React Native dependencies. Together they tell a practical enterprise story: integrate incrementally and build faster.

Inclusion priority: High to medium.

Sources:

- [Expo Brownfield docs](https://docs.expo.dev/versions/latest/sdk/brownfield/)
- [Expo SDK 55 Brownfield section](https://expo.dev/changelog/sdk-55)
- [RNRepo blog source](https://swmansion.com/blog/rnrepo-faster-react-native-builds-through-prebuilt-artifacts-004903b5e510/)

Exclusions/notes: Brownfield is hard to make exciting without a concrete host app. RNRepo is mostly Android/CI/build-system oriented today, with iOS support described as beta in available search results. The Software Mansion blog fetch returned a generic site page, so verify details from RNRepo docs/GitHub before finalizing slide copy.

Demo idea/feasibility: Not a live iPad demo. Best shown as a simple architecture diagram: native host app, Expo/RN feature bundle, bidirectional messaging, and build artifact cache. RNRepo is source-only unless build timing data is available.

## 5. On-Device AI: LLMs, Camera, RAG, And Testability

Suggested slide angle/title: "AI Moves Onto The Phone"

Why it matters: React Native AI libraries are converging around real mobile use cases: local LLMs, multimodal input, camera frames, local RAG, and privacy-preserving workflows. VisionCamera V5 and SimCam make camera-based AI more practical to develop and test.

Inclusion priority: High.

Sources:

- [React Native AI by Callstack](https://github.com/callstackincubator/ai)
- [React Native ExecuTorch v0.8.0 source](https://swmansion.com/blog/react-native-executorch-v0.8.0-a-library-milestone/)
- [React Native RAG source](https://swmansion.com/blog/introducing-react-native-rag-fbb62efa4991/)
- [VisionCamera V5](https://blog.margelo.com/whats-new-in-visioncamera-v5)
- [SimCam](https://simcam.swmansion.com/)
- [React Native Evals](https://rn-evals.vercel.app/)

Exclusions/notes: The Software Mansion AI blog fetches returned generic pages, but release/search results point to ExecuTorch v0.8 adding VisionCamera integration, segmentation, VLMs, faster Whisper, and bare RN support, and React Native RAG providing local/offline retrieval with ExecuTorch integration. Verify exact phrasing before final slide copy. RN Evals is a useful context link, not a product feature.

Demo idea/feasibility: Medium. A live on-device LLM/RAG demo on iPad may be heavy and should be tested early. A lighter demo could be VisionCamera V5 concepts, a recorded ExecuTorch/VisionCamera clip, or SimCam showing QR/image injection in the iOS simulator. SimCam itself is Mac/simulator tooling, not an iPad runtime demo.

## 6. Widgets, Live Activities, And Auxiliary App Surfaces

Suggested slide angle/title: "React Native Leaves The App Window"

Why it matters: `expo-widgets` and Voltra both target the same bigger shift: React developers building native auxiliary surfaces such as home screen widgets and Live Activities without hand-writing SwiftUI or Kotlin/Glance setup for every project.

Inclusion priority: High.

Sources:

- [Home screen widgets and Live Activities in Expo](https://expo.dev/blog/home-screen-widgets-and-live-activities-in-expo)
- [Expo Widgets docs](https://docs.expo.dev/versions/v55.0.0/sdk/widgets/)
- [Voltra](https://www.use-voltra.dev/)

Exclusions/notes: `expo-widgets` is alpha and iOS-focused. Voltra describes iOS and Android widgets/Live Activities-style surfaces, but should be treated as a separate ecosystem option rather than an Expo SDK feature.

Demo idea/feasibility: Good, but not necessarily inside the deck. iPad home screen widgets may be demoable with a development build; Live Activities/Dynamic Island are better on iPhone or as a recorded clip. Mark Android widget support as source/video unless an Android device is available.

## 7. Expo UI: SwiftUI And Jetpack Compose From React

Suggested slide angle/title: "Platform UI Without Leaving React"

Why it matters: Expo UI is moving from curiosity to a serious way to use platform-native UI systems from React. SDK 55 promotes Jetpack Compose to beta, expands Material 3 components, updates SwiftUI APIs, adds modifiers and Markdown support, and makes custom views/modifiers more extensible.

Inclusion priority: High.

Sources:

- [Expo SDK 55 Expo UI section](https://expo.dev/changelog/sdk-55)
- [React Native Rewind: Expo UI, The Death of WebViews, and Gary the Potato-Powered LLM](https://thereactnativerewind.com/issues/expo-ui-the-death-of-webviews-and-gary-the-potato-powered-llm)

Exclusions/notes: Expo UI does not mean one identical component implementation for iOS and Android. It may encourage platform-specific components where that buys better native behavior. The Rewind link is commentary, not a primary release source.

Demo idea/feasibility: Strong for iPad if using SwiftUI components through `@expo/ui/swift-ui` in a future demo route. Jetpack Compose is Android-only, so for this iPad deck it should be shown as source, screenshot, or short recorded demo.

## 8. Visual UI And Design Libraries: Making Apps Feel Fresh

Suggested slide angle/title: "New Tools For Better-Looking Apps"

Why it matters: A wave of libraries is making it easier to ship distinctive, polished React Native UI without writing everything from scratch: easing curves, icon systems, animation primitives, styling utilities, native sheets, shared elements, and re-parenting/portal effects.

Inclusion priority: Medium to high.

Sources:

- [react-native-ease](https://github.com/AppAndFlow/react-native-ease)
- [react-native-nano-icons](https://github.com/software-mansion-labs/react-native-nano-icons)
- [Reanimated 4.2 source](https://swmansion.com/blog/introducing-reanimated-4-2-0-71eea21ca861/)
- [True Sheet 3.9 release](https://sheet.lodev09.com/blog/release-3-9)
- [True Sheet](https://sheet.lodev09.com/)
- [react-native-teleport](https://kirillzyusko.github.io/react-native-teleport/blog/welcome)
- [react-native-tailwind](https://github.com/mgcrea/react-native-tailwind)
- [Unistyles 3.0](https://www.reactnativecrossroads.com/posts/introducing-unistyles-3/)

Exclusions/notes: Keep this slide about expressive UI and implementation ergonomics, not raw frame-time performance. Reanimated overlaps with the performance story, but here the emphasis should be on what it enables visually: layout transitions, shared transitions, gestures, and polish. Nano Icons was previously represented by an unreachable X link; use the GitHub repository as the source.

Demo idea/feasibility: Very good on iPad if narrowed to a small "design details" demo: a Nano Icons row, one or two `react-native-ease` curves, and a Reanimated/True Sheet/Teleport interaction. True Sheet side sheets are especially natural on iPad. The styling libraries are better shown through before/after code or a visual component sample than as a live feature demo.

## 9. High-Performance UI Libraries: Keeping Rich Interfaces Fast

Suggested slide angle/title: "The New Architecture Library Wave"

Why it matters: The other side of the UI story is performance. Several libraries are now using the New Architecture, Nitro, Fabric, or worklets to reduce JS thread pressure, improve rendering throughput, or move expensive work closer to native code.

Inclusion priority: Medium. This could be a fast "lightning round" slide rather than multiple slides.

Sources:

- [Margelo and Discord performance deep dive](https://blog.margelo.com/margelo-discord-react-native-performance)
- [Legend List](https://github.com/LegendApp/legend-list)
- [Pulsar React Native SDK](https://docs.swmansion.com/pulsar/sdk/react-native/)
- [react-native-nitro-vector](https://github.com/gideon-del/react-native-nitro-vector)
- [React Native Boost](https://react-native-boost.oss.kuatsu.de/)
- [TypeGPU blog](https://docs.swmansion.com/TypeGPU/blog/)

Exclusions/notes: Do not try to cover every library in detail. Best candidates for the actual deck are the Discord performance story, Legend List, and one Nitro/native-code example. TypeGPU is not React Native-specific from the fetched page and should stay source-only unless paired with a RN-specific GPU example. Pulsar haptics are interesting, but better on iPhone than iPad.

Demo idea/feasibility: Medium. A small list stress test with Legend List is feasible on iPad, as is a simple before/after performance visualization. The Discord performance deep dive and Nitro/native-code examples may work better as diagrams or short code excerpts unless there is time to build a controlled benchmark.

## 10. Agentic Developer Tooling And Ecosystem Signals

Suggested slide angle/title: "The Tooling Layer Gets Agentic"

Why it matters: The ecosystem is adding tools for AI-assisted debugging, component workflows, push testing, super-app bundling, and community-level visibility. This is less about end-user APIs and more about how React Native teams build, inspect, and operate apps in 2026.

Inclusion priority: Medium.

Sources:

- [Metro MCP](https://metromcp.dev/)
- [Argent](https://argent.swmansion.com/)
- [Rozenite](https://github.com/callstackincubator/rozenite)
- [React Native Storybook 8](https://storybook.js.org/blog/react-native-storybook-8/)
- [Re.Pack 5](https://www.callstack.com/blog/announcing-re-pack-5-with-rspack-module-federation)
- [Quick Push](https://github.com/betomoedano/quick-push)
- [Expo skills](https://github.com/expo/skills)
- [State of React Native 2025](https://results.stateofreactnative.com/en-US/developer-background/)
- [React Native Evals](https://rn-evals.vercel.app/)

Exclusions/notes: Storybook 8 and Re.Pack 5 are older than the main April 2026 release window, but still useful if the talk wants a "things you may have missed" section. State of React Native is context data, not news. Re.Pack is most relevant to super-app/module-federation audiences.

Demo idea/feasibility: Mostly not an iPad app demo. Metro MCP, Argent, and Rozenite are better as a short developer-tooling screen recording or live laptop sidebar demo, ideally showing an agent or inspector interacting with the running Expo app. Quick Push is a macOS menu bar tool. Storybook can be demoed on device if already integrated, but it may distract from the news deck.

## Excluded Or Deferred Links

- [Marc Rousavy X post](https://x.com/mrousavy/status/2044712909373100295): Fetch returned 403 and search did not reveal reliable content. Keep out unless manually verified.
- [Expo Series B funding](https://expo.dev/blog/what-expo-s-series-b-funding-means-for-you): Useful opener/context, but not a technical topic unless tied to Expo Agent, AI tooling, or hiring/investment in Expo infrastructure.
- [State of React Native 2025](https://results.stateofreactnative.com/en-US/developer-background/): Good supporting statistic source; defer as a standalone topic.
- [Re.Pack 5](https://www.callstack.com/blog/announcing-re-pack-5-with-rspack-module-federation) and [Storybook 8](https://storybook.js.org/blog/react-native-storybook-8/): Good tooling mentions, but older and lower priority than SDK/RN/AI/native-surface topics.
- [Expo Video docs](https://docs.expo.dev/versions/latest/sdk/video/), [Expo Audio docs](https://docs.expo.dev/versions/latest/sdk/audio/), [react-native-video](https://github.com/TheWidlarzGroup/react-native-video), and [Nitro Player](https://nitroplayer.riteshshukla.in/): Useful media stack links, but dropped as a main topic because the presentation angle mostly reduces to "use these libraries" and is less distinctive than the other 2026 stories.
- [TypeGPU blog](https://docs.swmansion.com/TypeGPU/blog/), [react-native-nitro-vector](https://github.com/gideon-del/react-native-nitro-vector), and [React Native Boost](https://react-native-boost.oss.kuatsu.de/): Interesting but likely too niche for the main narrative unless used in a short performance lightning-round slide.

## Suggested Narrative Order

1. Start with the platform reset: RN 0.83 to 0.85 and Expo SDK 55.
2. Move into what users can feel: Router v55, Expo UI, widgets, Live Activities, and polished visual UI.
3. Shift to what teams can adopt: Brownfield, RNRepo, and development-build-first workflows.
4. Show the frontier: on-device AI with camera/RAG/LLMs.
5. End with the ecosystem lightning round: performance libraries, agentic tooling, Storybook, and other team workflows.

If the final deck must stay near ten slides, use one slide per topic group and make groups 9 and 10 fast, visual roundups rather than deep dives.
