import { For, Show } from 'solid-js'

import type { HomeArticleItem } from '@/components/home/home-article-card.tsx'

import { HomeArticleCard } from '@/components/home/home-article-card.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'

type FeaturedVariant = 'feature' | 'stack' | 'aside'

interface ColumnConfig {
  indices: number[]
  variant: FeaturedVariant
  rows: number
}

const LAYOUT_CONFIGS = {
  lg: [
    { indices: [0, 1], variant: 'stack', rows: 2 },
    { indices: [2], variant: 'feature', rows: 1 },
    { indices: [3, 4, 5, 6, 7], variant: 'aside', rows: 5 },
  ] as ColumnConfig[],
  sm: [
    { indices: [0], variant: 'feature', rows: 1 },
    { indices: [1, 2], variant: 'stack', rows: 2 },
  ] as ColumnConfig[],
}

function FeaturedLink(props: { article: HomeArticleItem; variant: FeaturedVariant }) {
  return (
    <a
      href={`/article/${props.article.id}`}
      class="group block h-full min-h-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2"
    >
      <HomeArticleCard article={props.article} variant={props.variant} />
    </a>
  )
}

function FeaturedColumn(props: { items: HomeArticleItem[]; config: ColumnConfig }) {
  return (
    <div class="flex min-h-0 flex-col">
      <For each={props.config.indices}>
        {(dataIndex, i) => (
          <>
            <div class="min-h-0 flex-1">
              <Show when={props.items[dataIndex]} fallback={<div class="h-full" />}>
                {(item) => <FeaturedLink article={item()} variant={props.config.variant} />}
              </Show>
            </div>
            {i() < props.config.indices.length - 1 ? (
              <Separator class={props.config.rows === 5 ? 'my-1.5' : 'my-2'} />
            ) : null}
          </>
        )}
      </For>
    </div>
  )
}

export function HomeFeaturedSection(props: { items: HomeArticleItem[] }) {
  return (
    <section class="space-y-6">
      <header class="space-y-2">
        <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">Home Featured</p>
        <h1 class="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">精选内容</h1>
      </header>

      <div class="relative hidden lg:grid lg:h-180 lg:grid-cols-[1fr_1.24fr_1fr] lg:gap-x-16">
        <For each={LAYOUT_CONFIGS.lg}>
          {(conf, i) => (
            <>
              <FeaturedColumn items={props.items} config={conf} />
              {i() < LAYOUT_CONFIGS.lg.length - 1 ? (
                <Separator
                  orientation="vertical"
                  class="absolute"
                  style={{
                    left:
                      i() === 0
                        ? 'calc((100% / (1 + 1.24 + 1)) * 1)'
                        : 'calc((100% / (1 + 1.24 + 1)) * 2.24)',
                  }}
                />
              ) : null}
            </>
          )}
        </For>
      </div>

      <div class="relative hidden sm:grid sm:h-168 sm:grid-cols-[1.2fr_1fr] sm:gap-x-8 lg:hidden">
        <For each={LAYOUT_CONFIGS.sm}>
          {(conf, i) => (
            <>
              <FeaturedColumn items={props.items} config={conf} />
              {i() < LAYOUT_CONFIGS.sm.length - 1 ? (
                <Separator
                  orientation="vertical"
                  class="absolute"
                  style={{ left: 'calc((100% / (1.2 + 1)) * 1.2)' }}
                />
              ) : null}
            </>
          )}
        </For>
      </div>
    </section>
  )
}

function FeaturedColumnSkeleton(props: { config: ColumnConfig }) {
  return (
    <div class="flex h-full min-h-0 flex-col">
      <For each={props.config.indices}>
        {(_, i) => (
          <>
            <div class="min-h-0 flex-1">
              <Skeleton class="h-full w-full rounded-none" />
            </div>
            {i() < props.config.indices.length - 1 ? (
              <div class={props.config.rows === 5 ? 'my-1.5' : 'my-2'} />
            ) : null}
          </>
        )}
      </For>
    </div>
  )
}

export function HomeFeaturedSectionSkeleton() {
  return (
    <section class="space-y-6">
      <header class="space-y-2">
        <Skeleton class="h-3 w-16 rounded-none" />
        <Skeleton class="h-9 w-40 rounded-none" />
      </header>

      <div class="hidden lg:grid lg:h-180 lg:grid-cols-[1fr_1.24fr_1fr] lg:gap-8">
        <For each={LAYOUT_CONFIGS.lg}>{(conf) => <FeaturedColumnSkeleton config={conf} />}</For>
      </div>

      <div class="hidden sm:grid sm:h-168 sm:grid-cols-[1.2fr_1fr] sm:gap-8 lg:hidden">
        <For each={LAYOUT_CONFIGS.sm}>{(conf) => <FeaturedColumnSkeleton config={conf} />}</For>
      </div>
    </section>
  )
}
