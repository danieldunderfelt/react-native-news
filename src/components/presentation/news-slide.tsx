import { Text, View } from 'react-native'

import { SlideFrame, SlideKicker } from '@/components/presentation/slide-frame'

type NewsSlideProps = {
  eyebrow: string
  title: string
  subtitle?: string
  kicker?: string
  bullets?: string[]
  links?: string[]
  align?: 'center' | 'start'
}

export function NewsSlide({
  eyebrow,
  title,
  subtitle,
  kicker,
  bullets = [],
  links = [],
  align = 'start',
}: NewsSlideProps) {
  return (
    <SlideFrame eyebrow={eyebrow} title={title} subtitle={subtitle} align={align}>
      {bullets.length ? (
        <View className={align === 'center' ? 'mt-4 w-full max-w-[760px] gap-4' : 'mt-auto gap-4'}>
          {kicker ? <SlideKicker>{kicker}</SlideKicker> : null}
          <BulletList bullets={bullets} />
        </View>
      ) : null}

      {links.length ? <SourceLinks links={links} centered={align === 'center'} /> : null}
    </SlideFrame>
  )
}

export function BulletList({ bullets }: { bullets: string[] }) {
  return (
    <View className='gap-4'>
      {bullets.map((bullet) => (
        <View
          key={bullet}
          className='flex-row items-center gap-4 rounded-3xl border border-border-subtle bg-panel-soft px-6 py-5'>
          <View className='h-3 w-3 rounded-full bg-accent' />
          <Text className='flex-1 text-2xl leading-9 text-ink'>{bullet}</Text>
        </View>
      ))}
    </View>
  )
}

export function SourceLinks({ links, centered = false }: { links: string[]; centered?: boolean }) {
  return (
    <View
      className={
        centered ? 'mt-10 flex-row flex-wrap justify-center gap-3' : 'mt-8 flex-row flex-wrap gap-3'
      }>
      {links.map((link) => (
        <View
          key={link}
          className='rounded-full border border-border-subtle bg-panel-soft px-4 py-2'>
          <Text className='text-sm font-semibold text-ink-muted'>{link}</Text>
        </View>
      ))}
    </View>
  )
}
