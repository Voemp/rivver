import { Button as UiButton } from '@ui-sdk/solid/button'
import { omit } from 'solid-js'

import { cn } from '@/lib/utils'

type UiButtonProps = Parameters<typeof UiButton>[0]
type ButtonVariant = 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link'
type ButtonSize = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'

const baseClasses =
  'group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4'

const variantClasses: Record<ButtonVariant, string> = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/80',
  outline: 'border-border bg-background shadow-xs hover:bg-muted hover:text-foreground',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  ghost: 'hover:bg-muted hover:text-foreground',
  destructive: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
  link: 'text-primary underline-offset-4 hover:underline',
}

const sizeClasses: Record<ButtonSize, string> = {
  default: 'h-9 gap-1.5 px-2.5',
  xs: 'h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs [&_svg:not([class*=\'size-\'])]:size-3',
  sm: 'h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5',
  lg: 'h-10 gap-1.5 px-2.5',
  icon: 'size-9',
  'icon-xs': 'size-6 rounded-[min(var(--radius-md),8px)] [&_svg:not([class*=\'size-\'])]:size-3',
  'icon-sm': 'size-8 rounded-[min(var(--radius-md),10px)]',
  'icon-lg': 'size-10',
}

export const buttonVariants = ({
  variant = 'default',
  size = 'default',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) =>
  cn(baseClasses, variantClasses[variant], sizeClasses[size], className)

type ButtonProps = Omit<UiButtonProps, 'class'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  class?: string
}

export function Button(props: ButtonProps) {
  const rest = omit(props, 'variant', 'size', 'class')

  return (
    <UiButton
      {...rest}
      class={buttonVariants({ variant: props.variant, size: props.size, className: props.class })}
    />
  )
}
