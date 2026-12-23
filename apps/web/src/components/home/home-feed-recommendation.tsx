import { ArrowUpRight } from '@lucide/solid'
import { createMemo, Errored, For, Loading, Repeat, Show } from 'solid-js'

import { feedPopularQuery } from '@/api/queries'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils.ts'
import { type ContentType, contentTypeLabels } from '@/types/content'
import { formatRecentTime } from '@/utils/date'

type HomeFeedRecommendationProps = {
  contentType?: ContentType
}

const getFeedFallback = (title: string) => {
  const trimmed = title.trim()
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : 'F'
}

export function HomeFeedRecommendation(props: HomeFeedRecommendationProps) {
  const feeds = createMemo(() => feedPopularQuery(6, props.contentType))

  return (
    <Errored fallback={() => null}>
      <Loading fallback={<HomeFeedRecommendationSkeleton />}>
        <Show when={feeds()}>
          {(items) => (
            <Show when={items().length > 0}>
              <aside class="hidden lg:block lg:w-72 xl:w-76">
                <div class="space-y-4">
                  <header class="space-y-1">
                    <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                      popular feeds
                    </p>
                    <h3 class="text-lg font-semibold tracking-tight text-foreground">热门订阅源</h3>
                  </header>

                  <div class="space-y-3">
                    <For each={items()} keyed={(feed) => feed.id}>
                      {(feed, index) => (
                        <div>
                          <a
                            href={`/feed/${feed().id}`}
                            class="group block rounded-md py-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2"
                          >
                            <div class="flex items-start gap-3">
                              <Avatar class="mt-0.5 size-10 ring-1 ring-border/60">
                                <AvatarImage src={feed().image ?? undefined} alt={feed().title} />
                                <AvatarFallback class="text-xs font-semibold">
                                  {getFeedFallback(feed().title)}
                                </AvatarFallback>
                              </Avatar>

                              <div class="min-w-0 flex-1 space-y-1">
                                <div class="flex items-center gap-2">
                                  <p class="truncate text-sm font-semibold text-foreground group-hover:underline">
                                    {feed().title || '未命名订阅源'}
                                  </p>
                                  <span class="shrink-0 text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                    {contentTypeLabels[feed().contentType]}
                                  </span>
                                </div>

                                <p class="line-clamp-2 text-xs leading-5 text-muted-foreground">
                                  {feed().description?.trim() || feed().url}
                                </p>

                                <div class="flex items-center gap-2 text-[11px] text-muted-foreground">
                                  <span>{feed().subscriberCount.toLocaleString('zh-CN')} 订阅</span>
                                  <span class="h-3 w-px bg-border/60" />
                                  <span>{formatRecentTime(feed().lastFetchedAt)}</span>
                                  <div
                                    class={cn(
                                      'pointer-events-none',
                                      'translate-y-1 opacity-0 transition-all duration-200',
                                      'group-hover:translate-y-0 group-hover:opacity-100',
                                    )}
                                  >
                                    <ArrowUpRight class="size-4 text-muted-foreground/80" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </a>

                          {index() < items().length - 1 ? <Separator class="mt-3" /> : null}
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </aside>
            </Show>
          )}
        </Show>
      </Loading>
    </Errored>
  )
}

export function HomeFeedRecommendationSkeleton() {
  return (
    <aside class="hidden lg:block lg:w-72 xl:w-76">
      <div class="space-y-4">
        <header class="space-y-1">
          <Skeleton class="h-3 w-28 rounded-none" />
          <Skeleton class="h-6 w-28 rounded-none" />
        </header>

        <div class="space-y-3">
          <Repeat count={6}>
            {(i) => (
              <div>
                <div class="flex items-start gap-3 py-1">
                  <Skeleton class="size-10 rounded-full" />
                  <div class="min-w-0 flex-1 space-y-2">
                    <Skeleton class="h-4 w-4/5 rounded-none" />
                    <Skeleton class="h-3 w-full rounded-none" />
                    <Skeleton class="h-3 w-5/6 rounded-none" />
                    <Skeleton class="h-3 w-2/3 rounded-none" />
                  </div>
                </div>
                {i < 5 ? <Separator class="mt-3" /> : null}
              </div>
            )}
          </Repeat>
        </div>
      </div>
    </aside>
  )
}
