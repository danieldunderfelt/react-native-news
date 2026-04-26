import { Link } from 'expo-router'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { withUniwind } from 'uniwind'

import { getFirstSlideHref, presentations } from '@/presentation/slides'

const StyledSafeAreaView = withUniwind(SafeAreaView)
const StyledScrollView = withUniwind(ScrollView)

export default function HomeScreen() {
  return (
    <View className='flex-1 bg-canvas'>
      <StyledSafeAreaView className='flex-1'>
        <View className='absolute inset-0 overflow-hidden'>
          <View className='absolute -right-32 -top-24 h-96 w-96 rounded-full bg-accent opacity-20' />
          <View className='absolute -bottom-28 left-20 h-80 w-80 rounded-full bg-blueprint opacity-15' />
        </View>

        <StyledScrollView className='flex-1' contentContainerClassName='grow px-14 py-12'>
          <Text className='text-sm font-bold uppercase tracking-[4px] text-accent-soft'>
            React Native News
          </Text>
          <Text className='mt-8 max-w-[900px] text-[64px] font-black leading-[72px] tracking-[-2px] text-ink'>
            Monthly presentation editions
          </Text>
          <Text className='mt-5 max-w-[720px] text-2xl leading-9 text-ink-muted'>
            Pick an edition to open its first slide. Slide navigation only works inside an edition,
            so this index can grow into a proper library of talks.
          </Text>

          <View className='mt-16 gap-5'>
            {presentations.map((presentation) => (
              <Link key={presentation.slug} href={getFirstSlideHref(presentation)} asChild>
                <Pressable className='rounded-[32px] border border-border-subtle bg-panel px-8 py-7'>
                  <Text className='text-sm font-bold uppercase tracking-[3px] text-mint'>
                    {presentation.eyebrow}
                  </Text>
                  <Text className='mt-3 text-3xl font-black text-ink'>{presentation.title}</Text>
                  <Text className='mt-3 max-w-[720px] text-xl leading-8 text-ink-muted'>
                    {presentation.description}
                  </Text>
                  <Text className='mt-6 text-lg font-bold text-accent-soft'>Start edition →</Text>
                </Pressable>
              </Link>
            ))}
          </View>
        </StyledScrollView>
      </StyledSafeAreaView>
    </View>
  )
}
