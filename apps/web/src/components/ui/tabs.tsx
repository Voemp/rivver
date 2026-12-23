import {
  Tabs as UiTabs,
  TabsList as UiTabsList,
  TabsPanel as UiTabsPanel,
  TabsTab as UiTabsTab,
} from '@ui-sdk/solid/tabs'
import { omit } from 'solid-js'

import { cn } from '@/lib/utils'

type UiTabsProps = Parameters<typeof UiTabs>[0]
export function Tabs(props: UiTabsProps) {
  return <UiTabs {...props} />
}

type UiTabsListProps = Parameters<typeof UiTabsList>[0]
export function TabsList(props: Omit<UiTabsListProps, 'class'> & { class?: string }) {
  const rest = omit(props, 'class')
  return (
    <UiTabsList
      {...rest}
      class={cn(
        'inline-flex h-9 w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground',
        props.class,
      )}
    />
  )
}

type UiTabsTabProps = Parameters<typeof UiTabsTab>[0]
export function TabsTrigger(props: Omit<UiTabsTabProps, 'class'> & { class?: string }) {
  const rest = omit(props, 'class')
  return (
    <UiTabsTab
      {...rest}
      class={cn(
        'relative inline-flex h-[calc(100%-1px)] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-selected:bg-background data-selected:text-foreground data-selected:shadow-sm',
        props.class,
      )}
    />
  )
}

type UiTabsPanelProps = Parameters<typeof UiTabsPanel>[0]
export function TabsContent(props: Omit<UiTabsPanelProps, 'class'> & { class?: string }) {
  const rest = omit(props, 'class')
  return (
    <UiTabsPanel {...rest} class={cn('flex-1 text-sm outline-none', props.class)} />
  )
}
