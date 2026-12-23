import type { FeedInfo } from '@/components/feed/feed-info-card.tsx'

import { Avatar, AvatarImage } from '@/components/ui/avatar.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { formatRecentTime } from '@/utils/date'

type ArticleTitleCardProps = {
  title: string | null
  author: string | null
  pubDate: Date | null
  feed: FeedInfo
}

export function ArticleTitleCard(props: ArticleTitleCardProps) {
  return (
    <header class="mx-auto max-w-3xl pb-10 sm:pb-12">
      <div class="mb-6 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-muted-foreground/80 uppercase">
        <span>Title</span>
        <span class="h-px w-12 bg-border/70" />
      </div>

      <div class="space-y-8">
        <h1 class="text-4xl leading-[1.06] font-semibold tracking-[-0.04em] text-balance text-foreground sm:text-5xl lg:text-6xl">
          {props.title ?? 'Untitled Article'}
        </h1>

        <div class="grid grid-cols-3 gap-5 text-sm text-muted-foreground sm:text-left lg:grid-cols-2">
          <div class="space-y-1.5">
            <p class="text-[11px] font-medium tracking-[0.2em] text-muted-foreground/75 uppercase">
              Author
            </p>
            <p class="text-sm font-medium text-foreground">{props.author ?? 'Unknown'}</p>
          </div>

          <div class="space-y-1.5">
            <p class="text-[11px] font-medium tracking-[0.2em] text-muted-foreground/75 uppercase">
              Published
            </p>
            <p class="text-sm font-medium text-foreground">{formatRecentTime(props.pubDate)}</p>
          </div>

          <div class="space-y-1.5 lg:hidden">
            <p class="text-[11px] font-medium tracking-[0.2em] text-muted-foreground/75 uppercase">
              Feed
            </p>
            <div class="flex items-center space-x-1.5">
              <Avatar class="size-6 ring-1 ring-border/70">
                <AvatarImage src={props.feed.image ?? undefined} alt={props.feed.title} />
              </Avatar>
              <p class="text-sm font-medium text-foreground">{props.feed.title}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export function ArticleTitleSkeleton() {
  return (
    <header class="mx-auto max-w-3xl pb-10 sm:pb-12">
      <div class="mb-6 flex items-center gap-3">
        <Skeleton class="h-3 w-16 rounded-none" />
        <Skeleton class="h-px w-12 rounded-none" />
      </div>

      <div class="space-y-8">
        <div class="space-y-3">
          <Skeleton class="h-10 w-full rounded-none sm:h-12" />
          <Skeleton class="h-10 w-5/6 rounded-none sm:h-12" />
        </div>

        <div class="grid grid-cols-3 gap-5 text-sm text-muted-foreground sm:text-left lg:grid-cols-2">
          <div class="space-y-1.5">
            <Skeleton class="h-3 w-16 rounded-none" />
            <Skeleton class="h-4 w-24 rounded-none" />
          </div>

          <div class="space-y-1.5">
            <Skeleton class="h-3 w-20 rounded-none" />
            <Skeleton class="h-4 w-28 rounded-none" />
          </div>

          <div class="space-y-1.5 lg:hidden">
            <Skeleton class="h-3 w-14 rounded-none" />
            <div class="flex items-center space-x-1.5">
              <Skeleton class="size-6 rounded-full" />
              <Skeleton class="h-4 w-20 rounded-none" />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
