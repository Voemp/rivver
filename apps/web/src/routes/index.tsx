import type { RouteProps } from '@solidjs/router'

import { defineFileRoute } from '@solidjs/router/fs'
import { createMemo, createSignal, Errored, isPending, Loading, Show } from 'solid-js'

import type { HomeArticleItem } from '@/components/common/article-card.tsx'
import type { ContentType } from '@/types/content'

import { feedPopularQuery, popularArticlesQuery, recommendationArticlesQuery } from '@/api/queries'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import {
  HomeFeaturedSection,
  HomeFeaturedSectionSkeleton,
} from '@/components/home/home-featured-section.tsx'
import { HomeFlowSection, HomeFlowSectionSkeleton } from '@/components/home/home-flow-section.tsx'
import { Separator } from '@/components/ui/separator'
import { env } from '@/config/env'
import { useAuth } from '@/hooks/use-auth.tsx'
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll'
import { contentTypeSearchSchema, parseContentType } from '@/lib/content'

export const route = defineFileRoute('/', {
  search: contentTypeSearchSchema,
  preload: ({ location }) => {
    const contentType = parseContentType(
      new URLSearchParams(location.search).get('type') ?? undefined,
    )
    void feedPopularQuery(6, contentType)
  },
})

export default function HomePage(props: RouteProps<typeof route>) {
  const auth = useAuth()
  const contentType = createMemo(() =>
    parseContentType(new URLSearchParams(props.location.search).get('type') ?? undefined),
  )
  const listKey = () => `${auth.isAuthed() ? 'in' : 'out'}:${contentType() ?? 'all'}`

  return (
    <Show when={listKey()} keyed>
      {(key) => {
        const [authState, type] = key.split(':')
        return <HomeList isAuthed={authState === 'in'} contentType={parseContentType(type)} />
      }}
    </Show>
  )
}

function HomeList(props: { isAuthed: boolean; contentType?: ContentType }) {
  const pageSize = env.articleListPageSize
  const [page, setPage] = createSignal(0)
  const items = createMemo(async (previous: HomeArticleItem[] = []) => {
    const currentPage = page()
    const offset = currentPage * pageSize
    const next = props.isAuthed
      ? await recommendationArticlesQuery(offset, pageSize, props.contentType)
      : await popularArticlesQuery(offset, pageSize, props.contentType)
    if (currentPage === 0) return next

    const map = new Map<number, HomeArticleItem>()
    for (const item of previous) map.set(item.id, item)
    for (const item of next) map.set(item.id, item)
    return [...map.values()]
  })
  const loadingMore = () => isPending(() => items())
  const hasMore = () => items().length > 0 && items().length >= (page() + 1) * pageSize

  const { targetRef } = useInfiniteScroll({
    disabled: () => loadingMore() || !hasMore(),
    onLoadMore: () => setPage((current) => current + 1),
  })

  return (
    <Errored fallback={(_, reset) => <ErrorState onRetry={reset} />}>
      <Loading fallback={<HomeSkeleton />}>
        <Show
          when={items().length > 0}
          fallback={
            <EmptyState title="暂无内容" description="稍后回来看看，系统正在整理新文章。" />
          }
        >
          <section class="space-y-10">
            <HomeFeaturedSection items={items()} />

            <Separator class="hidden sm:block" />

            <HomeFlowSection items={items()} contentType={props.contentType} />

            <div ref={targetRef} class="py-4 text-center text-sm text-muted-foreground">
              {loadingMore() ? '加载更多中...' : hasMore() ? '下拉加载更多' : '没有更多内容了'}
            </div>
          </section>
        </Show>
      </Loading>
    </Errored>
  )
}

function HomeSkeleton() {
  return (
    <section class="space-y-10">
      <HomeFeaturedSectionSkeleton />
      <Separator />
      <HomeFlowSectionSkeleton />
    </section>
  )
}
