import { For, Repeat } from 'solid-js'

import { Skeleton } from '@/components/ui/skeleton.tsx'
import { cn } from '@/lib/utils'

export type HeadingItem = {
  id: string
  text: string
  level: number
  progress: number
  active: boolean
}

type ArticleTocCardProps = {
  progress: number
  headings: HeadingItem[]
}

export function ArticleTocCard(props: ArticleTocCardProps) {
  const clampedProgress = () => Math.max(0, Math.min(100, props.progress))
  const visibleHeadings = () => props.headings.slice(0, 12)

  return (
    <nav aria-label="Article contents" class="w-full min-w-0">
      <div class="space-y-3 pb-4">
        <div class="flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.24em] text-muted-foreground/80 uppercase">
          <span>Reading</span>
          <span class="text-foreground/90">{clampedProgress()}%</span>
        </div>

        <div class="h-px bg-border/80">
          <div
            class="h-full bg-foreground/85 transition-[width] duration-300"
            style={{ width: `${clampedProgress()}%` }}
          />
        </div>
      </div>

      <div class="mt-4 space-y-1 pl-4">
        <For each={visibleHeadings()} keyed={(heading) => heading.id}>
          {(heading) => {
            const itemProgress = () => Math.max(0, Math.min(100, heading().progress))
            const isRead = () => itemProgress() >= 100

            return (
              <a
                href={`#${heading().id}`}
                class={cn(
                  'flex items-center gap-2 py-2 text-sm leading-5 transition-colors duration-200',
                  heading().active
                    ? '-translate-y-0.5 text-foreground'
                    : isRead()
                      ? 'text-foreground/72'
                      : 'text-muted-foreground hover:text-foreground',
                )}
                style={{ 'padding-left': `${Math.max(heading().level - 1, 0) * 10}px` }}
              >
                <span
                  aria-hidden="true"
                  class={cn(
                    'mt-0.5 size-1.5 shrink-0 rounded-full transition-colors',
                    heading().active
                      ? 'bg-foreground'
                      : isRead()
                        ? 'bg-foreground/50'
                        : 'bg-border',
                  )}
                />
                <span class="min-w-0 flex-1 truncate">{heading().text}</span>
              </a>
            )
          }}
        </For>
      </div>
    </nav>
  )
}

export function ArticleTocSkeleton() {
  const widths = ['w-5/6', 'w-4/5', 'w-2/3']

  return (
    <div class="w-full min-w-0">
      <div class="space-y-3 pb-4">
        <div class="flex items-center justify-between gap-3">
          <Skeleton class="h-3 w-20 rounded-none" />
          <Skeleton class="h-3 w-10 rounded-none" />
        </div>
        <Skeleton class="h-px w-full rounded-none" />
      </div>

      <div class="mt-4 space-y-2 pl-4">
        <Repeat count={8}>
          {(index) => (
            <div class="flex items-center gap-2">
              <Skeleton class="size-1.5 rounded-full" />
              <Skeleton class={`h-3 ${widths[index % 3] ?? 'w-4/5'} rounded-none`} />
            </div>
          )}
        </Repeat>
      </div>
    </div>
  )
}
