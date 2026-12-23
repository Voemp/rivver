import type { JSX } from '@solidjs/web'

import { Inbox } from '@lucide/solid'

type EmptyStateProps = {
  title?: string
  description?: string
  action?: JSX.Element
}

export function EmptyState(props: EmptyStateProps) {
  return (
    <div class="relative flex min-h-[42vh] items-center justify-center overflow-hidden bg-linear-to-br from-background via-card to-muted/30 px-6 py-14 text-center">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.08),transparent_55%)]"
      />
      <div class="relative flex max-w-md flex-col items-center gap-3">
        <div class="flex h-14 w-14 items-center justify-center rounded-full border border-border/60 bg-background/70 shadow-sm">
          <Inbox class="h-7 w-7 text-muted-foreground" />
        </div>
        <h3 class="text-lg font-semibold">{props.title ?? '暂无内容'}</h3>
        <p class="text-sm text-muted-foreground">{props.description ?? '当前没有可展示的数据。'}</p>
        {props.action}
      </div>
    </div>
  )
}
