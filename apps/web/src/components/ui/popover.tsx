import {
  Popover,
  PopoverContent as UiPopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/solid/popover'
import { omit } from 'solid-js'

import { cn } from '@/lib/utils'

type UiPopoverContentProps = Parameters<typeof UiPopoverContent>[0]
type PopoverContentProps = Omit<UiPopoverContentProps, 'class'> & { class?: string }

export function PopoverContent(props: PopoverContentProps) {
  const rest = omit(props, 'class')

  return (
    <UiPopoverContent
      {...rest}
      class={cn(
        'z-50 flex w-72 flex-col gap-4 rounded-xl border border-border bg-popover p-4 text-sm text-popover-foreground shadow-md outline-none',
        props.class,
      )}
    />
  )
}

export { Popover, PopoverDescription, PopoverTitle, PopoverTrigger }
