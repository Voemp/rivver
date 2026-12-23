import { RefreshCw, Sparkles } from '@lucide/solid'
import { Match, Show, Switch } from 'solid-js'

import { ArticleAiSummarySkeleton } from '@/components/article/article-ai-summary-skeleton'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { renderMarkdown } from '@/lib/markdown'
import { cn } from '@/lib/utils'

import styles from './article-ai-summary-card.module.css'

type ArticleAiSummaryCardProps = {
  summary: string | null
  pending: boolean
  errorMessage?: string
  onRetry?: () => void
  layout?: 'aside' | 'inline'
  class?: string
}

export function ArticleAiSummaryCard(props: ArticleAiSummaryCardProps) {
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

          <Show when={props.pending}>
            <div class="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/70 px-3 py-1 text-xs text-muted-foreground">
              <Spinner class="size-3.5" />
              Generating
            </div>
          </Show>
        </div>

        <div class={cn('overflow-y-auto pr-1', contentMaxHeightClass())}>
          <Switch
            fallback={
              <p class="text-sm leading-6 text-muted-foreground">
                Summary will appear here after the article content is processed.
              </p>
            }
          >
            <Match when={props.summary} keyed>
              {(summary) => <div class="typeset" innerHTML={renderMarkdown(summary)} />}
            </Match>
            <Match when={props.pending}>
              <ArticleAiSummarySkeleton />
            </Match>
            <Match when={props.errorMessage} keyed>
              {(message) => (
                <div class="space-y-4">
                  <p class="text-sm leading-6 text-muted-foreground">{message}</p>
                  <Show when={props.onRetry}>
                    <Button
                      variant="outline"
                      size="sm"
                      class="rounded-full"
                      onClick={() => props.onRetry?.()}
                    >
                      <RefreshCw class="size-3.5" />
                      Retry
                    </Button>
                  </Show>
                </div>
              )}
            </Match>
          </Switch>
        </div>
      </div>
    </section>
  )
}
