import { createSignal, Show } from 'solid-js'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { cn } from '@/lib/utils'
import { type ContentType, contentTypeLabels } from '@/types/content'

export type FeedInfo = {
  id: number
  title: string
  description: string | null
  image: string | null
  url: string
  subscriberCount: number | null
  contentType: ContentType
}

type FeedInfoCardProps = {
  feed: FeedInfo
  subscribed: boolean | undefined
  onSubscribe: () => void
  onUnsubscribe: () => void
  linkToFeed?: boolean
}

const formatSubscriberCount = (subscriberCount: number | null) => {
  return (subscriberCount ?? 0).toLocaleString('zh-CN')
}

const getFeedFallback = (title: string) => {
  const trimmedTitle = title.trim()
  if (!trimmedTitle) return 'F'
  return trimmedTitle.slice(0, 1).toUpperCase()
}

export function FeedInfoCard(props: FeedInfoCardProps) {
  const [confirmOpen, setConfirmOpen] = createSignal(false)
  const description = () => props.feed.description?.trim() || props.feed.url || '暂无简介'
  const linkLabel = () => (props.feed.title ? `查看 ${props.feed.title}` : '查看订阅源')

  return (
    <div class="flex items-center gap-4 pb-4">
      <Show
        when={props.linkToFeed}
        fallback={
          <Avatar class="size-16 ring-1 ring-border/70">
            <AvatarImage src={props.feed.image ?? undefined} alt={props.feed.title} />
            <AvatarFallback class="text-sm font-semibold">
              {getFeedFallback(props.feed.title)}
            </AvatarFallback>
          </Avatar>
        }
      >
        <a
          href={`/feed/${props.feed.id}`}
          aria-label={linkLabel()}
          class="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2"
        >
          <Avatar class="size-16 ring-1 ring-border/70">
            <AvatarImage src={props.feed.image ?? undefined} alt={props.feed.title} />
            <AvatarFallback class="text-sm font-semibold">
              {getFeedFallback(props.feed.title)}
            </AvatarFallback>
          </Avatar>
        </a>
      </Show>

      <div class="min-w-0 flex-1 space-y-1">
        <div class="space-y-1">
          <Show
            when={props.linkToFeed}
            fallback={
              <>
                <div class="flex items-center gap-2">
                  <p class="truncate text-sm font-semibold text-foreground">
                    {props.feed.title || '未命名订阅源'}
                  </p>
                  <span class="inline-flex shrink-0 items-center rounded-full border border-border/70 bg-muted/55 px-2 py-0.5 text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {contentTypeLabels[props.feed.contentType]}
                  </span>
                </div>
                <p class="truncate text-xs leading-5 text-muted-foreground">{description()}</p>
              </>
            }
          >
            <a
              href={`/feed/${props.feed.id}`}
              aria-label={linkLabel()}
              class={cn(
                'group block rounded-md transition-colors outline-none',
                'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2',
              )}
            >
              <div class="flex items-center gap-2">
                <p class="truncate text-sm font-semibold text-foreground group-hover:underline">
                  {props.feed.title || '未命名订阅源'}
                </p>
                <span class="inline-flex shrink-0 items-center rounded-full border border-border/70 bg-muted/55 px-2 py-0.5 text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {contentTypeLabels[props.feed.contentType]}
                </span>
              </div>
              <p class="truncate text-xs leading-5 text-muted-foreground">{description()}</p>
            </a>
          </Show>
        </div>

        <Show
          when={props.subscribed}
          fallback={
            <button
              type="button"
              class={buttonVariants({ size: 'sm', className: 'w-full' })}
              onClick={() => props.onSubscribe()}
            >
              {`订阅 ${formatSubscriberCount(props.feed.subscriberCount)}`}
            </button>
          }
        >
          <Popover
            open={confirmOpen()}
            onOpenChange={(open) => {
              setConfirmOpen(open)
            }}
          >
            <PopoverTrigger
              class={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className:
                  'w-full border-transparent bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground',
              })}
            >
              已订阅
            </PopoverTrigger>
            <PopoverContent align="end" class="w-72 rounded-2xl p-4">
              <div class="space-y-3">
                <div class="space-y-1">
                  <p class="text-sm font-semibold text-foreground">确认取消订阅？</p>
                  <p class="text-xs leading-5 text-muted-foreground">
                    取消后，这个订阅源会从你的订阅列表里移除。
                  </p>
                </div>

                <div class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    class={buttonVariants({ variant: 'ghost', size: 'sm' })}
                    onClick={() => setConfirmOpen(false)}
                  >
                    先保留
                  </button>
                  <button
                    type="button"
                    class={buttonVariants({ variant: 'outline', size: 'sm' })}
                    onClick={() => {
                      setConfirmOpen(false)
                      props.onUnsubscribe()
                    }}
                  >
                    取消订阅
                  </button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </Show>
      </div>
    </div>
  )
}

export function FeedInfoSkeleton() {
  return (
    <div class="flex items-center gap-4 pb-4">
      <Skeleton class="size-16 rounded-full" />
      <div class="min-w-0 flex-1 space-y-2">
        <div class="space-y-1">
          <Skeleton class="h-4 w-3/4 rounded-none" />
          <Skeleton class="h-3 w-full rounded-none" />
        </div>
        <Skeleton class="h-8 w-full" />
      </div>
    </div>
  )
}
