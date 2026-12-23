import { Sparkles } from '@lucide/solid'

import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import styles from './article-ai-summary-card.module.css'

export function ArticleAiSummarySkeleton() {
  return (
    <div class="space-y-4">
      <Skeleton class="h-4 w-11/12 rounded-none" />
      <Skeleton class="h-4 w-full rounded-none" />
      <Skeleton class="h-4 w-10/12 rounded-none" />
      <Skeleton class="h-4 w-9/12 rounded-none" />
    </div>
  )
}

type ArticleAiSummarySkeletonCardProps = {
  layout?: 'aside' | 'inline'
  class?: string
}

export function ArticleAiSummarySkeletonCard(props: ArticleAiSummarySkeletonCardProps) {
  const contentMaxHeightClass = () =>
    props.layout === 'aside' ? 'max-h-[calc(100dvh-16rem)]' : 'max-h-72 sm:max-h-80'

  return (
    <section class={cn('relative overflow-hidden rounded-4xl p-px', styles.root, props.class)}>
      <div class={styles.glow} aria-hidden="true" />
      <div class={styles.beam} aria-hidden="true" />

      <div
        class={cn(
          'relative rounded-[25px] px-5 py-5 sm:px-6 sm:py-6',
          'border border-border/60 bg-background/92 backdrop-blur-xl',
          'shadow-[0_24px_80px_-48px_rgba(15,23,42,0.55)]',
        )}
      >
        <div class="mb-5 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <div
              class={cn(
                'flex size-9 items-center justify-center rounded-2xl',
                'bg-linear-to-br from-teal-500/18 via-yellow-400/16 to-orange-500/20',
                'text-teal-600 dark:text-teal-400',
              )}
            >
              <Sparkles class="size-4" />
            </div>
            <div>
              <p class="text-[11px] font-medium tracking-[0.22em] text-muted-foreground/85 uppercase">
                AI Summary
              </p>
              <p class="text-sm font-medium text-foreground">Quick scan before you dive in</p>
            </div>
          </div>

          <div class="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/70 px-3 py-1 text-xs text-muted-foreground">
            <Spinner class="size-3.5" />
            Generating
          </div>
        </div>

        <div class={cn('overflow-y-auto pr-1', contentMaxHeightClass())}>
          <ArticleAiSummarySkeleton />
        </div>
      </div>
    </section>
  )
}
