import { ExternalLink } from '@lucide/solid'
import { int, type RouteProps, useNavigate } from '@solidjs/router'
import { defineFileRoute } from '@solidjs/router/fs'
import {
  type Accessor,
  action,
  createDeferred,
  createMemo,
  createOptimistic,
  Errored,
  For,
  Loading,
  Show,
} from 'solid-js'

import type { HomeArticleItem } from '@/components/common/article-card'

import {
  deleteSubscription,
  feedArticlesQuery,
  feedDetailQuery,
  feedSubscriptionQuery,
  postSubscription,
  revalidateFeedState,
  revalidateSubscriptions,
} from '@/api/queries'
import { VerticalCard } from '@/components/common/article-card'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/use-auth'
import { contentTypeSearchSchema, parseContentType, parseNumericId } from '@/lib/content'
import { cn } from '@/lib/utils'
import { type ContentType, contentTypeLabels, contentTypeOptions } from '@/types/content'

type FeedDetailData = {
  id: number
  title: string
  description: string | null
  image: string | null
  url: string
  link: string | null
  subscriberCount: number | null
  contentType: ContentType
}

export const route = defineFileRoute('/feed/:id', {
  matchFilters: { id: int },
  search: contentTypeSearchSchema,
  preload: ({ params, location }) => {
    const id = Number(params.id)
    const contentType = parseContentType(
      new URLSearchParams(location.search).get('type') ?? undefined,
    )
    void feedDetailQuery(id)
    void feedArticlesQuery(id, 0, 50, contentType)
  },
})

export default function FeedDetailPage(props: RouteProps<typeof route>) {
  const id = createMemo(() => parseNumericId(props.params.id))
  const contentType = createMemo(() =>
    parseContentType(new URLSearchParams(props.location.search).get('type') ?? undefined),
  )
  const feed = createMemo(() => feedDetailQuery(id()))

  return (
    <Errored fallback={(_, reset) => <ErrorState onRetry={reset} />}>
      <Loading on={id()} fallback={<FeedDetailSkeleton />}>
        <FeedDetailContent id={id()} feed={feed()} contentType={contentType()} />
      </Loading>
    </Errored>
  )
}

type FeedDetailContentProps = {
  id: number
  feed: FeedDetailData
  contentType?: ContentType
}

function FeedDetailContent(props: FeedDetailContentProps) {
  const auth = useAuth()
  const navigate = useNavigate()
  const articles = createMemo(() => feedArticlesQuery(props.id, 0, 50, props.contentType))
  const articleCount = createDeferred(() => articles().length)
  const subscription = createMemo(() =>
    auth.isAuthed() ? feedSubscriptionQuery(props.id).then((result) => result.subscribed) : false,
  )
  const [subscribed, setSubscribed] = createOptimistic(() => subscription())
  const [subscriberCount, setSubscriberCount] = createOptimistic(
    () => props.feed.subscriberCount ?? 0,
  )
  const [pendingSub, setPendingSub] = createOptimistic(false)

  const toggleSubscription = action(function* (next: boolean) {
    setSubscribed(next)
    setSubscriberCount((count) => Math.max(0, count + (next ? 1 : -1)))
    setPendingSub(true)
    try {
      if (next) {
        yield postSubscription({ url: props.feed.url, title: props.feed.title })
      } else {
        yield deleteSubscription(props.id)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update subscription')
      return
    }
    revalidateFeedState(props.id)
    revalidateSubscriptions()
    yield Promise.all([feedSubscriptionQuery(props.id), feedDetailQuery(props.id)])
  })

  const handleSubscribeToggle = () => {
    if (!auth.ensureAuthed()) return
    void toggleSubscription(!subscribed()).catch(() => {})
  }

  const description = () => props.feed.description?.trim() || props.feed.url || '暂无简介'
  const tabValue = () => props.contentType ?? 'all'

  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div class="flex min-w-0 items-center gap-4">
          <Avatar class="size-14 ring-1 ring-border/60">
            <AvatarImage src={props.feed.image ?? undefined} alt={props.feed.title} />
            <AvatarFallback class="text-sm font-semibold">
              {(props.feed.title || 'F').slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div class="min-w-0 space-y-1">
            <div class="flex items-center">
              <h1 class="truncate text-xl font-semibold tracking-tight text-foreground">
                {props.feed.title || '未命名订阅源'}
              </h1>
              <span class="ml-2 inline-flex shrink-0 items-center rounded-full border border-border/70 bg-muted/55 px-2.5 py-1 text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                {contentTypeLabels[props.feed.contentType]}
              </span>
              <Show when={props.feed.link}>
                <Button
                  size="icon-sm"
                  variant="link"
                  class="cursor-pointer rounded-full"
                  onClick={() => {
                    if (props.feed.link) {
                      window.open(props.feed.link, '_blank', 'noopener,noreferrer')
                    }
                  }}
                  aria-label="打开订阅源链接"
                  title="打开订阅源链接"
                >
                  <ExternalLink />
                </Button>
              </Show>
            </div>
            <p class="line-clamp-2 text-sm text-muted-foreground">{description()}</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-6">
          <div class="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              订阅{' '}
              <span class="font-semibold text-foreground">
                {subscriberCount().toLocaleString('zh-CN')}
              </span>
            </span>
            <span class="h-3 w-px bg-border/60" />
            <span>
              内容{' '}
              <span class="font-semibold text-foreground">
                <Loading fallback={<span>0</span>}>
                  {articleCount().toLocaleString('zh-CN')}
                </Loading>
              </span>
            </span>
          </div>
          <Button
            variant={subscribed() ? 'outline' : 'default'}
            class={cn('w-24 cursor-pointer', subscribed() && 'border-border/70 bg-card')}
            disabled={pendingSub()}
            onClick={handleSubscribeToggle}
          >
            {subscribed() ? '取消订阅' : '订阅'}
          </Button>
        </div>
      </div>

      <Tabs
        value={tabValue()}
        onValueChange={(value) => {
          if (!value) return
          if (value === 'all') {
            navigate(`/feed/${props.id}`, { replace: true })
            return
          }
          const nextType = parseContentType(value)
          if (nextType) navigate(`/feed/${props.id}?type=${nextType}`, { replace: true })
        }}
        class="flex flex-col gap-4"
      >
        <TabsList aria-label="内容类型">
          <TabsTrigger value="all" class="flex-none px-4">
            全部
          </TabsTrigger>
          <For each={contentTypeOptions}>
            {(contentType) => (
              <TabsTrigger value={contentType} class="flex-none px-4">
                {contentTypeLabels[contentType]}
              </TabsTrigger>
            )}
          </For>
        </TabsList>
      </Tabs>

      <FeedArticlesSection id={props.id} contentType={props.contentType} articles={articles} />
    </section>
  )
}

function FeedArticlesSection(props: {
  id: number
  contentType?: ContentType
  articles: Accessor<HomeArticleItem[]>
}) {
  return (
    <Loading
      on={[props.id, props.contentType]}
      fallback={
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map(() => (
            <FeedArticleSkeleton />
          ))}
        </div>
      }
    >
      <Show
        when={props.articles().length > 0}
        fallback={
          <div class="mx-auto w-full max-w-3xl">
            <EmptyState title="暂无内容" description="该订阅源暂时还没有可展示的内容。" />
          </div>
        }
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <For each={props.articles()} keyed={(item: HomeArticleItem) => item.id}>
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
      </Show>
    </Loading>
  )
}

function FeedHeaderSkeleton() {
  return (
    <div class="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div class="flex min-w-0 items-center gap-4">
        <Skeleton class="size-14 rounded-full" />
        <div class="min-w-0 space-y-2">
          <Skeleton class="h-5 w-40 rounded-none" />
          <Skeleton class="h-4 w-64 rounded-none" />
        </div>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-3">
          <Skeleton class="h-3 w-20 rounded-none" />
          <Skeleton class="h-3 w-16 rounded-none" />
        </div>
        <Skeleton class="h-9 w-24" />
      </div>
    </div>
  )
}

function FeedArticleSkeleton() {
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

function FeedDetailSkeleton() {
  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <FeedHeaderSkeleton />
      <Skeleton class="h-9 w-62" />
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 8 }).map(() => (
          <FeedArticleSkeleton />
        ))}
      </div>
    </section>
  )
}
