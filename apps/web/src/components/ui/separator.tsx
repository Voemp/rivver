import { Separator as UiSeparator } from '@ui-sdk/solid/separator'

import { cn } from '@/lib/utils'

type SeparatorProps = Omit<Parameters<typeof UiSeparator>[0], 'class'> & { class?: string }

export function Separator(props: SeparatorProps) {
  return (
    <UiSeparator
      orientation={props.orientation}
      decorative={props.decorative}
      style={props.style}
      class={cn(
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch',
        props.class,
      )}
    />
  )
}
