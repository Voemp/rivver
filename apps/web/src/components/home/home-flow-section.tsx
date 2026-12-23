import { For, Repeat } from 'solid-js'

import type { HomeArticleItem } from '@/components/common/article-card.tsx'
import type { ContentType } from '@/types/content'

import { HomeArticleCard } from '@/components/home/home-article-card.tsx'
import {
  HomeFeedRecommendation,
  HomeFeedRecommendationSkeleton,
} from '@/components/home/home-feed-recommendation'
import { Separator } from '@/components/ui/separator.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'

export function FlowLink(props: { article: HomeArticleItem; reverse: boolean }) {
  return (
    <a
      href={`/article/${props.article.id}`}
      class="group block outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2"
    >
      <HomeArticleCard article={props.article} variant="flow" reverse={props.reverse} />
    </a>
  )
}

export function FlowList(props: { items: HomeArticleItem[]; class?: string }) {
  return (
    <div class={props.class}>
      <For each={props.items} keyed={(item: HomeArticleItem) => item.id}>
        {(item, index) => (
          <div>
            <FlowLink article={item()} reverse={index() % 2 === 1} />
            {index() < props.items.length - 1 ? <Separator class="my-2" /> : null}
          </div>
        )}
      </For>
    </div>
  )
}

export function HomeFlowSection(props: { items: HomeArticleItem[]; contentType?: ContentType }) {
  return (
    <section class="space-y-3">
      <div class="hidden lg:grid lg:grid-cols-[minmax(0,40rem)_18rem] lg:justify-center lg:gap-x-12 xl:grid-cols-[minmax(0,42rem)_19rem]">
        <div class="space-y-3">
          <div class="space-y-1">
            <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">Flow List</p>
            <h2 class="text-lg font-semibold tracking-tight text-foreground">流式列表</h2>
          </div>
          <FlowList items={props.items.slice(8)} />
        </div>
        <HomeFeedRecommendation contentType={props.contentType} />
      </div>

      <div class="hidden sm:mx-auto sm:block sm:w-full sm:max-w-xl lg:hidden">
        <div class="space-y-1">
          <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">flow articles</p>
          <h2 class="text-lg font-semibold tracking-tight text-foreground">流式列表</h2>
        </div>
        <FlowList items={props.items.slice(3)} class="mt-3" />
      </div>

      <FlowList items={props.items} class="sm:hidden" />
    </section>
  )
}

export function HomeFlowSectionSkeleton() {
  return (
    <>
      <div class="hidden lg:grid lg:grid-cols-[minmax(0,40rem)_18rem] lg:justify-center lg:gap-x-12 xl:grid-cols-[minmax(0,42rem)_19rem]">
        <div class="space-y-3">
          <div class="space-y-1">
            <Skeleton class="h-3 w-24 rounded-none" />
            <Skeleton class="h-6 w-24 rounded-none" />
          </div>
          <Repeat count={5}>{() => <Skeleton class="h-40 rounded-none" />}</Repeat>
        </div>
        <HomeFeedRecommendationSkeleton />
      </div>

      <div class="hidden space-y-3 sm:mx-auto sm:block sm:w-full sm:max-w-xl lg:hidden">
        <div class="space-y-1">
          <Skeleton class="h-3 w-24 rounded-none" />
          <Skeleton class="h-6 w-24 rounded-none" />
        </div>
        <Repeat count={5}>{() => <Skeleton class="h-40 rounded-none" />}</Repeat>
      </div>

      <div class="space-y-3 sm:hidden">
        <Repeat count={5}>{() => <Skeleton class="h-40 rounded-none" />}</Repeat>
      </div>
    </>
  )
}
