import { router, usePathname } from 'expo-router'
import type { PropsWithChildren, ReactNode } from 'react'
import { Pressable, Text, useWindowDimensions, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { runOnJS } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

import { slideRoutes } from '@/app/_layout'
import { cn } from '@/lib/utils'

type SlideFrameProps = PropsWithChildren<{
  eyebrow: string
  title?: string
  subtitle?: string
  align?: 'center' | 'start'
}>

export function SlideFrame({
  eyebrow,
  title,
  subtitle,
  align = 'start',
  children,
}: SlideFrameProps) {
  const pathname = usePathname()
  const { width } = useWindowDimensions()
  const currentRoute = pathname.replace('/', '')
  const currentIndex = slideRoutes.findIndex((route) => route === currentRoute)
  const displayIndex = currentIndex + 1

  function goTo(index: number) {
    const nextRoute = slideRoutes[index]

    if (nextRoute) {
      router.replace(`/${nextRoute}`)
    }
  }

  function goNext() {
    goTo(currentIndex + 1)
  }

  function goPrev() {
    goTo(currentIndex - 1)
  }

  const panGesture = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-24, 24])
    .onEnd((event) => {
      if (event.translationX < -70) {
        runOnJS(goNext)()
      }

      if (event.translationX > 70) {
        runOnJS(goPrev)()
      }
    })

  return (
    <GestureDetector gesture={panGesture}>
      <View className='flex-1 bg-canvas'>
        <SafeAreaView className='flex-1'>
          <View className='absolute inset-0 overflow-hidden'>
            <View className='absolute -right-32 -top-24 h-96 w-96 rounded-full bg-accent opacity-20' />
            <View className='absolute -bottom-28 left-20 h-80 w-80 rounded-full bg-blueprint opacity-15' />
            <View className='absolute bottom-24 right-28 h-48 w-48 rounded-full bg-mint opacity-10' />
          </View>

          <Pressable
            className='flex-1 px-10 py-8 md:px-16'
            onPress={(event) => {
              if (event.nativeEvent.locationX > width / 2) {
                goNext()
              } else {
                goPrev()
              }
            }}>
            <View className='mb-8 flex-row items-center justify-between'>
              <Text className='text-sm font-semibold uppercase tracking-[4px] text-accent-soft'>
                {eyebrow}
              </Text>
              <Text className='text-sm font-medium text-ink-muted'>
                {displayIndex}/{slideRoutes.length}
              </Text>
            </View>

            <View
              className={cn(
                'flex-1 rounded-[36px] border border-border-subtle bg-panel/95 p-10 shadow-2xl md:p-14',
                align === 'center' && 'items-center justify-center',
              )}>
              {title ? (
                <View className={cn('mb-8 max-w-5xl', align === 'center' && 'items-center')}>
                  <Text
                    className={cn(
                      'text-6xl font-black leading-tight tracking-[-2px] text-ink md:text-7xl',
                      align === 'center' && 'text-center',
                    )}>
                    {title}
                  </Text>
                  {subtitle ? (
                    <Text
                      className={cn(
                        'mt-5 max-w-3xl text-2xl leading-9 text-ink-muted',
                        align === 'center' && 'text-center',
                      )}>
                      {subtitle}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {children}
            </View>
          </Pressable>
        </SafeAreaView>
      </View>
    </GestureDetector>
  )
}

export function SlideKicker({ children }: { children: ReactNode }) {
  return (
    <Text className='mb-4 text-lg font-semibold uppercase tracking-[3px] text-mint'>
      {children}
    </Text>
  )
}
