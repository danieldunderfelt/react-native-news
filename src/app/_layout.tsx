import '@/global.css'
import { DarkTheme, ThemeProvider } from '@react-navigation/native'
import { PortalHost } from '@rn-primitives/portal'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import Transition from 'react-native-screen-transitions'

import { Stack } from './stack'

export const slideRoutes = ['react-native-today', 'the-runtime-story'] as const

export type SlideRoute = (typeof slideRoutes)[number]

const presentationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#110f19',
    card: '#110f19',
    text: '#f7f2e8',
    border: 'transparent',
    primary: '#ff7a59',
  },
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView className='flex-1 bg-canvas'>
      <ThemeProvider value={presentationTheme}>
        <StatusBar style='light' hidden />
        <Stack
          screenOptions={{
            ...Transition.Presets.ZoomIn(),
          }}>
          <Stack.Screen name='index' />
          {slideRoutes.map((name) => (
            <Stack.Screen key={name} name={name} />
          ))}
        </Stack>
        <PortalHost />
      </ThemeProvider>
    </GestureHandlerRootView>
  )
}
