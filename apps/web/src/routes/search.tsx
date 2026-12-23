import { Search } from '@lucide/solid'
import { type RouteProps, useNavigate } from '@solidjs/router'
import { defineFileRoute } from '@solidjs/router/fs'
import { createMemo, createSignal, Errored, For, Loading, Show } from 'solid-js'

import type { HomeArticleItem } from '@/components/common/article-card'

import { articleSearchQuery } from '@/api/queries'
import { VerticalCard } from '@/components/common/article-card'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { searchQuerySchema } from '@/lib/content'

export const route = defineFileRoute('/search', {
  search: searchQuerySchema,
  preload: ({ location }) => {
    const q = (new URLSearchParams(location.search).get('q') ?? '').trim()
    if (q) void articleSearchQuery(q, 0, 24)
  },
})

export default function SearchPage(props: RouteProps<typeof route>) {
  const navigate = useNavigate()
  const query = createMemo(() => (new URLSearchParams(props.location.search).get('q') ?? '').trim())
  const [value, setValue] = createSignal(() => query())

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    const nextQuery = value().trim()
    navigate(nextQuery ? `/search?q=${encodeURIComponent(nextQuery)}` : '/search')
  }

  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="space-y-4">
        <div class="space-y-1">
          <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">Article Search</p>
          <h1 class="text-2xl font-semibold tracking-tight text-foreground">搜索文章</h1>
        </div>

        <form onSubmit={handleSubmit} class="mx-auto w-full max-w-xl">
          <div class="relative">
            <Input
              value={value()}
              onValueChange={(nextValue) => {
                setValue(nextValue)
              }}
              placeholder="搜索标题、摘要或正文片段"
              class="h-11 rounded-full pr-14 pl-4 text-sm"
            />
            <button
              type="submit"
              class="absolute top-1/2 right-1 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="提交搜索"
            >
              <Search class="size-4.5" />
            </button>
          </div>
        </form>
      </div>

      <Show
        when={query()}
        fallback={
          <EmptyState
            title="输入关键词开始搜索"
            description="支持标题、摘要和正文片段检索，并包含模糊匹配。"
          />
        }
      >
        {(q) => (
          <Errored
            fallback={(_, reset) => (
              <ErrorState
                title="搜索失败"
                message="未能获取搜索结果，请稍后重试。"
                onRetry={reset}
              />
            )}
          >
            <Loading on={q()} fallback={<SearchPageSkeleton />}>
              <SearchResults q={q()} />
            </Loading>
          </Errored>
        )}
      </Show>
    </section>
  )
}

function SearchResults(props: { q: string }) {
  const results = createMemo(() => articleSearchQuery(props.q, 0, 24))

  return (
    <Show
      when={results().length > 0}
      fallback={
        <EmptyState
          title="没有找到相关文章"
          description={`没有匹配“${props.q}”的文章，试试更短的关键词或不同表达。`}
        />
      }
    >
      <div class="space-y-4">
        <div class="flex items-end justify-between gap-3">
          <div class="space-y-1">
            <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">Results</p>
            <h2 class="text-lg font-semibold tracking-tight text-foreground">
              “{props.q}” 的搜索结果
            </h2>
          </div>
          <p class="text-sm text-muted-foreground">{results().length} 条结果</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <For each={results()} keyed={(item: HomeArticleItem) => item.id}>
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
      </div>
    </Show>
  )
}

function SearchPageSkeleton() {
  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="space-y-4">
        <div class="space-y-2">
          <Skeleton class="h-3 w-28 rounded-none" />
          <Skeleton class="h-7 w-36 rounded-none" />
        </div>
        <Skeleton class="mx-auto h-11 w-full max-w-2xl rounded-full" />
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 8 }).map(() => (
          <Skeleton class="h-80 rounded-none" />
        ))}
      </div>
    </section>
  )
}
