import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@ui-sdk/solid/menu'
import { omit } from 'solid-js'

import { cn } from '@/lib/utils'

export const DropdownMenu = Menu

export function DropdownMenuTrigger(props: Parameters<typeof MenuTrigger>[0]) {
  return <MenuTrigger {...props} />
}

type UiMenuContentProps = Parameters<typeof MenuContent>[0]
export function DropdownMenuContent(
  props: Omit<UiMenuContentProps, 'class'> & { class?: string },
) {
  const rest = omit(props, 'class')

  return (
    <MenuContent
      {...rest}
      class={cn(
        'z-50 max-h-(--available-height) min-w-32 overflow-x-hidden overflow-y-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none',
        props.class,
      )}
    />
  )
}

type UiMenuGroupProps = Parameters<typeof MenuGroup>[0]
export function DropdownMenuGroup(props: UiMenuGroupProps) {
  return <MenuGroup {...props} />
}

type UiGroupLabelProps = Parameters<typeof MenuGroupLabel>[0]
export function DropdownMenuLabel(
  props: Omit<UiGroupLabelProps, 'class'> & { class?: string },
) {
  return (
    <MenuGroupLabel
      {...props}
      class={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', props.class)}
    />
  )
}

type UiMenuItemProps = Parameters<typeof MenuItem>[0]
export function DropdownMenuItem(
  props: Omit<UiMenuItemProps, 'class'> & { class?: string },
) {
  const rest = omit(props, 'class')

  return (
    <MenuItem
      {...rest}
      class={cn(
        'relative flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
        props.class,
      )}
    />
  )
}

type UiMenuSeparatorProps = Parameters<typeof MenuSeparator>[0]
export function DropdownMenuSeparator(
  props: Omit<UiMenuSeparatorProps, 'class'> & { class?: string },
) {
  return (
    <MenuSeparator
      {...props}
      class={cn('-mx-1 my-1 h-px bg-border', props.class)}
    />
  )
}
