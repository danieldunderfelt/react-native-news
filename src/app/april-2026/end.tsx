import { Image, Text, View } from 'react-native'

import { BulletList } from '@/components/presentation/news-slide'
import { SlideFrame, SlideKicker } from '@/components/presentation/slide-frame'

const bullets = [
  'Source links in the slides',
  'github.com/danieldunderfelt',
  'daniel@developsuperpowers.com',
  'https://x.com/ddunderfelt',
  'https://www.linkedin.com/in/ddunderfelt',
]

const repoUrl = 'https://github.com/danieldunderfelt/react-native-news'
const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(repoUrl)}`

export default function EndSlide() {
  return (
    <SlideFrame eyebrow='Thank You' title='Thank You' subtitle='Any questions?' align='center'>
      <View className='mt-4 w-full max-w-[860px] flex-row items-center justify-center gap-10'>
        <View className='flex-1 gap-4'>
          <SlideKicker>Links</SlideKicker>
          <BulletList bullets={bullets} />
        </View>

        <View className='items-center gap-4'>
          <Image
            source={{ uri: qrCodeUrl }}
            className='h-64 w-64'
            accessibilityLabel='QR code linking to the React Native News repository'
          />
          <Text className='text-center text-sm font-semibold text-ink-muted'>
            Scan for the repo
          </Text>
        </View>
      </View>
    </SlideFrame>
  )
}
