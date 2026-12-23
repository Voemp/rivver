import { defineFileRoute } from '@solidjs/router/fs'
import { createMemo, Errored, For, Loading } from 'solid-js'

import { favoritesQuery } from '@/api/queries'
import { VerticalCard, type HomeArticleItem } from '@/components/common/article-card.tsx'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Skeleton } from '@/components/ui/skeleton'

export const route = defineFileRoute('/favorites')

export default function FavoritesPage() {
  const items = createMemo(() => favoritesQuery(0, 10))

  return (
    <Errored fallback={(_, reset) => <ErrorState onRetry={reset} />}>
      <Loading fallback={<FavoritesSkeleton />}>
        <FavoritesContent items={items()} />
      </Loading>
    </Errored>
  )
}

function FavoritesContent(props: { items: HomeArticleItem[] }) {
  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="space-y-1">
        <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">Favorites</p>
        <h1 class="text-2xl font-semibold tracking-tight text-foreground">全部收藏</h1>
      </div>

      {props.items.length === 0 ? (
        <div class="mx-auto w-full max-w-3xl">
          <EmptyState title="暂无收藏" description="你收藏的文章会出现在这里。" />
        </div>
      ) : (
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <For each={props.items} keyed={(item: HomeArticleItem) => item.id}>
            {(item) => (
              <a
                href={`/article/${item().id}`}
                class="group block h-80 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2"
              >
                <VerticalCard article={item()} dense />
              </a>
            )}
          </For>
        </div>
      )}
    </section>
  )
}

function FavoriteCardSkeleton() {
  return (
    <div class="grid h-80 min-h-0 grid-rows-[56%_44%] overflow-hidden rounded-sm bg-transparent">
      <Skeleton class="h-full w-full rounded-none" />
      <div class="flex min-h-0 flex-col justify-between gap-2 p-2">
        <div class="space-y-2">
          <Skeleton class="h-4 w-5/6 rounded-none" />
          <Skeleton class="h-3.5 w-full rounded-none" />
          <Skeleton class="h-3.5 w-4/5 rounded-none" />
        </div>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Skeleton class="size-4.5 rounded-full" />
            <Skeleton class="h-3 w-20 rounded-none" />
          </div>
          <Skeleton class="h-3 w-12 rounded-none" />
        </div>
      </div>
    </div>
  )
}

function FavoritesSkeleton() {
  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="space-y-2">
        <Skeleton class="h-3 w-24 rounded-none" />
        <Skeleton class="h-7 w-28 rounded-none" />
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 8 }).map(() => (
          <FavoriteCardSkeleton />
        ))}
      </div>
    </section>
  )
}
