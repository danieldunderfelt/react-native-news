import '../../global.css'

import { DarkTheme, ThemeProvider } from '@react-navigation/native'
import { PortalHost } from '@rn-primitives/portal'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { initExecutorch } from 'react-native-executorch'
import { ExpoResourceFetcher } from 'react-native-executorch-expo-resource-fetcher'
import { withUniwind } from 'uniwind'

import { Stack } from '@/navigation/presentation-stack'
import { presentationScreens } from '@/presentation/slides'

const StyledGestureHandlerRootView = withUniwind(GestureHandlerRootView)

initExecutorch({
  resourceFetcher: ExpoResourceFetcher,
})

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
    <StyledGestureHandlerRootView className='flex-1 bg-canvas'>
      <ThemeProvider value={presentationTheme}>
        <StatusBar style='light' hidden />
        <Stack>
          <Stack.Screen name='index' />
          {presentationScreens.map((name) => (
            <Stack.Screen key={name} name={name} />
          ))}
        </Stack>
        <PortalHost />
      </ThemeProvider>
    </StyledGestureHandlerRootView>
  )
}
