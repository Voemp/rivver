import type { Treaty } from '@elysia/eden'

import { ArrowUpRight } from '@lucide/solid'

import type { appClient } from '@/api/client.ts'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx'
import { cn } from '@/lib/utils.ts'
import { formatRecentTime } from '@/utils/date.ts'

export type HomeArticleItem = Treaty.Data<typeof appClient.article.recommendation.get>[number]

type ArticleMetaProps = {
  article: HomeArticleItem
  compact?: boolean
  class?: string
}

type VerticalCardProps = {
  article: HomeArticleItem
  dense?: boolean
  class?: string
}

type AsideCardProps = {
  article: HomeArticleItem
  class?: string
}

type FlowCardProps = {
  article: HomeArticleItem
  reverse?: boolean
  class?: string
}

const getCardImage = (article: HomeArticleItem) => {
  const enclosure = article.enclosure
  if (enclosure?.type?.startsWith('image/')) {
    return enclosure.url
  }

  if (article.feed?.image) {
    return article.feed.image
  }

  return `https://picsum.photos/seed/rivver-home-${article.id}/960/540`
}

export function ArticleMeta(props: ArticleMetaProps) {
  const feedName = () => props.article.feed?.title.trim() || '未知来源'
  const feedInitial = () => feedName().slice(0, 1).toUpperCase()

  return (
    <div class={cn('flex items-center justify-between gap-2 text-muted-foreground', props.class)}>
      <div class="flex min-w-0 items-center gap-2">
        <Avatar class={cn('shrink-0', props.compact ? 'size-4.5' : 'size-5')}>
          <AvatarImage src={props.article.feed?.image ?? undefined} alt={feedName()} />
          <AvatarFallback class="text-[9px]">{feedInitial()}</AvatarFallback>
        </Avatar>
        <span class={cn('truncate', props.compact ? 'text-[11px]' : 'text-xs')}>{feedName()}</span>
      </div>
      <time
        datetime={props.article.pubDate ? new Date(props.article.pubDate).toISOString() : undefined}
        class={cn(
          'shrink-0 translate-y-1 transition-all duration-200',
          'group-hover:translate-y-0 group-hover:opacity-0',
          props.compact ? 'text-[10px]' : 'text-[11px]',
        )}
      >
        {formatRecentTime(props.article.pubDate)}
      </time>
    </div>
  )
}

export function VerticalCard(props: VerticalCardProps) {
  const image = () => getCardImage(props.article)

  return (
    <div
      class={cn(
        'grid h-full min-h-0 overflow-hidden rounded-sm bg-transparent transition-shadow duration-200',
        props.dense ? 'grid-rows-[56%_44%]' : 'grid-rows-[60%_40%]',
        props.class,
      )}
    >
      <div class="min-h-0 overflow-hidden bg-muted/60">
        <img
          src={image()}
          alt={props.article.title ?? '未命名文章'}
          referrerpolicy="no-referrer"
          loading="lazy"
          class="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </div>

      <div class="relative flex min-h-0 flex-col justify-between gap-2 p-2">
        <div>
          <h3
            class={cn(
              'font-semibold tracking-tight text-foreground transition-all group-hover:underline',
              props.dense
                ? 'mb-2 line-clamp-2 text-base leading-6'
                : 'mb-4 line-clamp-3 text-2xl leading-8',
            )}
          >
            {props.article.title ?? '未命名文章'}
          </h3>
          <p
            class={cn(
              'text-muted-foreground',
              props.dense ? 'line-clamp-2 text-sm leading-6' : 'line-clamp-3 text-base leading-7',
            )}
          >
            {props.article.summary?.trim() || '暂无摘要'}
          </p>
        </div>
        <ArticleMeta article={props.article} compact={props.dense} />

        <div
          class={cn(
            'pointer-events-none absolute right-2 bottom-2',
            'translate-y-1 opacity-0 transition-all duration-200',
            'group-hover:translate-y-0 group-hover:opacity-100',
          )}
        >
          <ArrowUpRight class="size-5 text-muted-foreground/80" />
        </div>
      </div>
    </div>
  )
}

export function AsideCard(props: AsideCardProps) {
  const image = () => getCardImage(props.article)

  return (
    <div
      class={cn(
        'grid h-full min-h-0 grid-cols-[minmax(0,1fr)_34%] gap-3 overflow-hidden rounded-sm',
        props.class,
      )}
    >
      <div class="relative flex min-w-0 flex-col justify-between gap-1.5 p-2">
        <div>
          <h3 class="mb-2 line-clamp-2 text-sm leading-5 font-semibold tracking-tight text-foreground transition-all group-hover:underline">
            {props.article.title ?? '未命名文章'}
          </h3>
          <p class="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {props.article.summary?.trim() || '暂无摘要'}
          </p>
        </div>
        <ArticleMeta article={props.article} compact />

        <div
          class={cn(
            'pointer-events-none absolute right-2 bottom-2',
            'translate-y-1 opacity-0 transition-all duration-200',
            'group-hover:translate-y-0 group-hover:opacity-100',
          )}
        >
          <ArrowUpRight class="size-5 text-muted-foreground/80" />
        </div>
      </div>

      <div class="h-full min-h-0 overflow-hidden bg-muted/60">
        <img
          src={image()}
          alt={props.article.title ?? '未命名文章'}
          referrerpolicy="no-referrer"
          loading="lazy"
          class="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </div>
    </div>
  )
}

export function FlowCard(props: FlowCardProps) {
  const image = () => getCardImage(props.article)

  return (
    <div
      class={cn(
        'grid items-stretch gap-3 overflow-hidden rounded-sm bg-transparent transition-shadow duration-200',
        props.reverse ? 'grid-cols-[minmax(0,1fr)_42%]' : 'grid-cols-[42%_minmax(0,1fr)]',
        props.class,
      )}
    >
      <div
        class={cn(
          'h-full max-h-0 min-h-40 overflow-hidden bg-muted/60',
          props.reverse ? 'order-2' : 'order-1',
        )}
      >
        <img
          src={image()}
          alt={props.article.title ?? '未命名文章'}
          referrerpolicy="no-referrer"
          loading="lazy"
          class="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </div>

      <div
        class={cn(
          'relative flex min-w-0 flex-col justify-between gap-1.5 p-2',
          props.reverse ? 'order-1' : 'order-2',
        )}
      >
        <div>
          <h3 class="mb-2 line-clamp-2 text-base leading-6 font-semibold tracking-tight text-foreground transition-all group-hover:underline">
            {props.article.title ?? '未命名文章'}
          </h3>
          <p class="line-clamp-2 text-sm leading-6 text-muted-foreground">
            {props.article.summary?.trim() || '暂无摘要'}
          </p>
        </div>
        <ArticleMeta article={props.article} />

        <div
          class={cn(
            'pointer-events-none absolute right-2 bottom-2',
            'translate-y-1 opacity-0 transition-all duration-200',
            'group-hover:translate-y-0 group-hover:opacity-100',
          )}
        >
          <ArrowUpRight class="size-5 text-muted-foreground/80" />
        </div>
      </div>
    </div>
  )
}
