import { router, usePathname } from 'expo-router'
import type { PropsWithChildren, ReactNode } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { SafeAreaView } from 'react-native-safe-area-context'
import { withUniwind } from 'uniwind'
import { scheduleOnRN } from 'react-native-worklets'

import { cn } from '@/lib/utils'
import { getPresentation } from '@/presentation/slides'

const StyledSafeAreaView = withUniwind(SafeAreaView)
const StyledScrollView = withUniwind(ScrollView)

type SlideFrameProps = PropsWithChildren<{
  eyebrow: string
  title?: string
  subtitle?: string
  align?: 'center' | 'start'
  scrollable?: boolean
}>

export function SlideFrame({
  eyebrow,
  title,
  subtitle,
  align = 'start',
  scrollable = true,
  children,
}: SlideFrameProps) {
  const pathname = usePathname()
  const [presentationSlug, currentRoute] = pathname.replace(/^\//, '').split('/')
  const presentation = getPresentation(presentationSlug)
  const slideRoutes = presentation?.slides ?? []
  const currentIndex = slideRoutes.findIndex((route) => route === currentRoute)
  const displayIndex = currentIndex + 1

  function goTo(index: number) {
    const nextRoute = slideRoutes[index]

    if (presentation && nextRoute) {
      router.replace({ pathname: `/${presentation.slug}/${nextRoute}` })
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
        scheduleOnRN(goNext)
      }

      if (event.translationX > 70) {
        scheduleOnRN(goPrev)
      }
    })

  return (
    <View className='flex-1 bg-canvas'>
      <StyledSafeAreaView className='flex-1'>
        <View className='absolute inset-0 overflow-hidden'>
          <View className='absolute -right-32 -top-24 h-96 w-96 rounded-full bg-accent opacity-20' />
          <View className='absolute -bottom-28 left-20 h-80 w-80 rounded-full bg-blueprint opacity-15' />
          <View className='absolute bottom-24 right-28 h-48 w-48 rounded-full bg-mint opacity-10' />
        </View>

        <View className='flex-1 px-14 pt-8'>
          <View className='mb-8 flex-row items-center justify-between'>
            <Text className='text-sm font-bold uppercase tracking-[4px] text-accent-soft'>
              {eyebrow}
            </Text>
            <Text className='text-sm font-semibold text-ink-muted'>
              {displayIndex}/{slideRoutes.length}
            </Text>
          </View>

          <View
            className={cn(
              'flex-1 overflow-hidden rounded-[36px] border border-border-subtle bg-panel shadow-2xl',
              align === 'center' && 'items-center',
            )}>
            {scrollable ? (
              <StyledScrollView
                className='flex-1 self-stretch'
                contentContainerClassName={cn(
                  'grow p-14',
                  align === 'center' && 'items-center justify-center',
                )}>
                {title ? (
                  <View className={cn('mb-8 max-w-[960px]', align === 'center' && 'items-center')}>
                    <Text
                      className={cn(
                        'text-[60px] font-black leading-[70px] tracking-[-2px] text-ink',
                        align === 'center' && 'text-center',
                      )}>
                      {title}
                    </Text>
                    {subtitle ? (
                      <Text
                        className={cn(
                          'mt-5 max-w-[760px] text-2xl leading-9 text-ink-muted',
                          align === 'center' && 'text-center',
                        )}>
                        {subtitle}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
                {children}
              </StyledScrollView>
            ) : (
              <View
                className={cn(
                  'flex-1 self-stretch p-14',
                  align === 'center' && 'items-center justify-center',
                )}>
                {title ? (
                  <View className={cn('mb-8 max-w-[960px]', align === 'center' && 'items-center')}>
                    <Text
                      className={cn(
                        'text-[60px] font-black leading-[70px] tracking-[-2px] text-ink',
                        align === 'center' && 'text-center',
                      )}>
                      {title}
                    </Text>
                    {subtitle ? (
                      <Text
                        className={cn(
                          'mt-5 max-w-[760px] text-2xl leading-9 text-ink-muted',
                          align === 'center' && 'text-center',
                        )}>
                        {subtitle}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
                {children}
              </View>
            )}
          </View>
        </View>
        <GestureDetector gesture={panGesture}>
          <View className='h-16 px-14 pt-2 flex-row items-center'>
            <Pressable className='h-full flex-1 justify-center' onPress={goPrev}>
              <Text className='text-6xl font-light text-border-subtle'>‹</Text>
            </Pressable>
            <Pressable className='h-full flex-1 items-end justify-center' onPress={goNext}>
              <Text className='text-6xl font-light text-border-subtle'>›</Text>
            </Pressable>
          </View>
        </GestureDetector>
      </StyledSafeAreaView>
    </View>
  )
}

export function SlideKicker({ children }: { children: ReactNode }) {
  return (
    <Text className='mb-4 text-lg font-bold uppercase tracking-[3px] text-mint'>{children}</Text>
  )
}
