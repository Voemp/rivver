import {
  Avatar as UiAvatar,
  AvatarFallback as UiAvatarFallback,
  AvatarImage as UiAvatarImage,
} from '@ui-sdk/solid/avatar'

import { cn } from '@/lib/utils'

type AvatarProps = Omit<Parameters<typeof UiAvatar>[0], 'class'> & { class?: string }
type AvatarImageProps = Omit<Parameters<typeof UiAvatarImage>[0], 'class'> & { class?: string }
type AvatarFallbackProps = Omit<Parameters<typeof UiAvatarFallback>[0], 'class'> & {
  class?: string
}

export function Avatar(props: AvatarProps) {
  return (
    <UiAvatar
      {...props}
      class={cn(
        'relative flex size-8 shrink-0 overflow-hidden rounded-full select-none',
        props.class,
      )}
    />
  )
}

export function AvatarImage(props: AvatarImageProps) {
  return (
    <UiAvatarImage
      {...props}
      class={cn('aspect-square size-full rounded-full object-cover', props.class)}
    />
  )
}

export function AvatarFallback(props: AvatarFallbackProps) {
  return (
    <UiAvatarFallback
      {...props}
      class={cn(
        'flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground',
        props.class,
      )}
    />
  )
}
