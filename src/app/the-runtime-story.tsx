import { Text, View } from 'react-native';

import { SlideFrame, SlideKicker } from '@/components/presentation/slide-frame';

const bullets = [
  'Expo Router turns slides into regular app routes.',
  'Shared framing keeps typography, spacing, and navigation consistent.',
  'Uniwind and React Native Reusables give the deck a reusable UI layer.',
]

export default function RuntimeStorySlide() {
  return (
    <SlideFrame
      eyebrow='Scaffold'
      title='A presentation that behaves like an app'
      subtitle='Each slide is a real route with animated navigation and gesture-first paging.'>
      <View className='mt-auto gap-4'>
        <SlideKicker>What is ready</SlideKicker>
        {bullets.map((bullet) => (
          <View
            key={bullet}
            className='flex-row items-center gap-4 rounded-3xl border border-border-subtle bg-panel-soft px-6 py-5'>
            <View className='h-3 w-3 rounded-full bg-accent' />
            <Text className='flex-1 text-2xl leading-9 text-ink'>{bullet}</Text>
          </View>
        ))}
      </View>
    </SlideFrame>
  )
}
