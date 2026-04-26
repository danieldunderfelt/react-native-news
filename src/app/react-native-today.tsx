import { Text, View } from 'react-native'

import { SlideFrame } from '@/components/presentation/slide-frame'
import { Button, ButtonText } from '@/components/ui/button'

export default function ReactNativeTodaySlide() {
  return (
    <SlideFrame
      align='center'
      eyebrow='React Native News'
      title='React Native in 2026'
      subtitle='A fast-moving update on Expo, React Native, and the tooling that is making native apps feel lighter to build.'>
      <View className='mt-4 flex-row gap-4'>
        <Button>
          <ButtonText>Expo 55</ButtonText>
        </Button>
        <Button variant='ghost'>
          <ButtonText variant='ghost'>React 19</ButtonText>
        </Button>
      </View>
      <Text className='mt-10 max-w-[680px] text-center text-xl leading-8 text-ink-muted'>
        Tap the right half or swipe left to continue. Tap the left half or swipe right to go back.
      </Text>
    </SlideFrame>
  )
}
