import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { Pressable, Text } from 'react-native'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'items-center justify-center rounded-full border border-border-subtle px-5 py-3',
  {
    variants: {
      variant: {
        default: 'bg-ink',
        ghost: 'bg-panel-soft',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type ButtonProps = ComponentProps<typeof Pressable> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, ...props }: ButtonProps) {
  return <Pressable className={cn(buttonVariants({ variant }), className)} {...props} />
}

type ButtonTextProps = ComponentProps<typeof Text> & VariantProps<typeof buttonVariants>

export function ButtonText({ className, variant, ...props }: ButtonTextProps) {
  return (
    <Text
      className={cn(
        'text-base font-semibold tracking-wide',
        variant === 'ghost' ? 'text-ink' : 'text-canvas',
        className,
      )}
      {...props}
    />
  )
}
