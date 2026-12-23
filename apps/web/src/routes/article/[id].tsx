import { Link as LinkIcon } from '@lucide/solid'
import { int, revalidate, type RouteProps } from '@solidjs/router'
import { defineFileRoute } from '@solidjs/router/fs'
import {
  action,
  createEffect,
  createMemo,
  createOptimistic,
  createSignal,
  Errored,
  Loading,
  Match,
  Show,
  Switch,
} from 'solid-js'

import type { SharePlatform, SharePlatformItem } from '@/components/article/article-action-buttons'

import {
  articleDetailQuery,
  articleFavoriteQuery,
  deleteFavorite,
  deleteSubscription,
  feedDetailQuery,
  feedSubscriptionQuery,
  postArticleAiSummary,
  postArticleClick,
  postArticleShare,
  postFavorite,
  postSubscription,
  revalidateFavorite,
  revalidateFeedState,
  revalidateSubscriptions,
} from '@/api/queries'
import {
  ArticleActionButtons,
  ArticleActionsSkeleton,
} from '@/components/article/article-action-buttons'
import { ArticleAiSummaryCard } from '@/components/article/article-ai-summary-card'
import { ArticleAiSummarySkeletonCard } from '@/components/article/article-ai-summary-skeleton'
import { ArticleAudioCard, ArticleAudioSkeleton } from '@/components/article/article-audio-card'
import { ArticleContentCard } from '@/components/article/article-content-card'
import { ArticleContentSkeleton } from '@/components/article/article-content-skeleton'
import { ArticleMediaDetail } from '@/components/article/article-media-detail'
import { ArticleTitleCard, ArticleTitleSkeleton } from '@/components/article/article-title-card.tsx'
import { ArticleTocCard, ArticleTocSkeleton } from '@/components/article/article-toc-card'
import { SiSinaweibo, SiTelegram, SiX } from '@/components/brand-icons'
import { FeedInfoCard, FeedInfoSkeleton } from '@/components/feed/feed-info-card'
import { ErrorState } from '@/components/feedback/error-state'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/use-auth'
import { useReadingProgress } from '@/hooks/use-reading-progress'
import { parseNumericId } from '@/lib/content'

const sharePlatforms: SharePlatformItem[] = [
  { key: 'copy', label: 'Copy link', icon: LinkIcon },
  { key: 'x', label: 'Share to X', icon: SiX },
  { key: 'weibo', label: 'Share to Weibo', icon: SiSinaweibo },
  { key: 'telegram', label: 'Share to Telegram', icon: SiTelegram },
]

type ArticleDetailData = {
  id: number
  feedId: number
  title: string | null
  link: string | null
  contentType: 'article' | 'image' | 'video'
  author: string | null
  pubDate: Date | null
  content: string | null
  aiSummary: string | null
  enclosure: {
    url: string
    type?: string
    length?: number
  } | null
}

type FeedDetailData = {
  id: number
  title: string
  description: string | null
  image: string | null
  url: string
  subscriberCount: number | null
  contentType: 'article' | 'image' | 'video'
}

const shareToPlatform = async (platform: SharePlatform, url: string): Promise<void> => {
  const encodedUrl = encodeURIComponent(url)
  const windowFeatures = 'noopener,noreferrer'

  switch (platform) {
    case 'copy':
      return navigator.clipboard.writeText(url)
    case 'x':
      window.open(`https://x.com/intent/tweet?url=${encodedUrl}`, '_blank', windowFeatures)
      break
    case 'weibo':
      window.open(
        `https://service.weibo.com/share/share.php?url=${encodedUrl}`,
        '_blank',
        windowFeatures,
      )
      break
    case 'telegram':
      window.open(`https://t.me/share/url?url=${encodedUrl}`, '_blank', windowFeatures)
      break
    default: {
      const exhaustive: never = platform
      console.warn(`Unknown share platform: ${String(exhaustive)}`)
      break
    }
  }

  return Promise.resolve()
}

export const route = defineFileRoute('/article/:id', {
  matchFilters: { id: int },
  preload: ({ params }) => {
    const id = Number(params.id)
    void articleDetailQuery(id)
      .then((article) => {
        void feedDetailQuery(article.feedId).catch(() => {})
      })
      .catch(() => {})
  },
})

export default function ArticlePage(props: RouteProps<typeof route>) {
  const auth = useAuth()
  const id = createMemo(() => parseNumericId(props.params.id))
  const article = createMemo(() => articleDetailQuery(id()))
  const feed = createMemo(() => feedDetailQuery(article().feedId))
  const subscription = createMemo(() =>
    auth.isAuthed() ? feedSubscriptionQuery(feed().id) : Promise.resolve(null),
  )
  const favorite = createMemo(() =>
    auth.isAuthed() ? articleFavoriteQuery(id()) : Promise.resolve(null),
  )

  createEffect(
    () => id(),
    (articleId) => {
      void postArticleClick(articleId).catch(() => {})
    },
  )

  return (
    <Errored fallback={(_, reset) => <ErrorState onRetry={reset} />}>
      <Loading on={id()} fallback={<ArticleSkeleton />}>
        <ArticleContent
          id={id()}
          article={article()}
          feed={feed()}
          subscription={subscription()}
          favorite={favorite()}
        />
      </Loading>
    </Errored>
  )
}

type ArticleContentProps = {
  id: number
  article: ArticleDetailData
  feed: FeedDetailData
  subscription: { subscribed: boolean } | null
  favorite: { favorited: boolean } | null
}

function ArticleContent(props: ArticleContentProps) {
  const auth = useAuth()
  const [favorited, setFavorited] = createOptimistic(() => props.favorite?.favorited ?? false)
  const [subscribed, setSubscribed] = createOptimistic(
    () => props.subscription?.subscribed ?? false,
  )
  const [subscriberCount, setSubscriberCount] = createOptimistic(
    () => props.feed.subscriberCount ?? 0,
  )
  const [sharePending, setSharePending] = createOptimistic(false)

  const displayFeed = createMemo<FeedDetailData>(() => ({
    ...props.feed,
    subscriberCount: subscriberCount(),
  }))

  const toggleFavorite = action(function* () {
    const articleId = props.id
    const next = !favorited()
    setFavorited(next)
    try {
      if (next) {
        yield postFavorite(articleId)
      } else {
        yield deleteFavorite(articleId)
      }
    } catch {
      toast.error('Favorite action failed')
      return
    }
    revalidateFavorite(articleId)
    yield articleFavoriteQuery(articleId)
  })

  const toggleSubscription = action(function* (next: boolean) {
    const feedId = props.feed.id
    const feedUrl = props.feed.url
    const feedTitle = props.feed.title
    setSubscribed(next)
    setSubscriberCount((count) => Math.max(0, count + (next ? 1 : -1)))
    try {
      if (next) {
        yield postSubscription({ url: feedUrl, title: feedTitle })
      } else {
        yield deleteSubscription(feedId)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update subscription')
      return
    }
    revalidateFeedState(feedId)
    revalidateSubscriptions()
    yield Promise.all([feedSubscriptionQuery(feedId), feedDetailQuery(feedId)])
  })

  const shareArticle = action(function* (platform: SharePlatform) {
    const articleId = props.id
    const shareUrl = window.location.href
    setSharePending(true)
    try {
      yield postArticleShare(articleId)
      yield shareToPlatform(platform, shareUrl)
      toast.success(platform === 'copy' ? 'Link copied' : 'Share window opened')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Share failed')
    }
  })

  const handleFavorite = () => {
    if (!auth.ensureAuthed()) return
    void toggleFavorite().catch(() => {})
  }

  const handleSubscribeToggle = (next: boolean) => {
    if (!auth.ensureAuthed()) return
    void toggleSubscription(next).catch(() => {})
  }

  const handleShare = (platform: SharePlatform) => {
    if (!auth.ensureAuthed()) return
    void shareArticle(platform).catch(() => {})
  }

  const isMedia = () =>
    props.article.contentType === 'image' || props.article.contentType === 'video'

  return (
    <Switch>
      <Match when={isMedia()}>
        <MediaArticleLayout
          article={props.article}
          feed={displayFeed()}
          subscribed={subscribed()}
          favorited={favorited()}
          sharePending={sharePending()}
          onSubscribe={() => handleSubscribeToggle(true)}
          onUnsubscribe={() => handleSubscribeToggle(false)}
          onFavorite={handleFavorite}
          onShare={handleShare}
        />
      </Match>
      <Match when={!isMedia()}>
        <StandardArticleLayout
          article={props.article}
          feed={displayFeed()}
          subscribed={subscribed()}
          favorited={favorited()}
          sharePending={sharePending()}
          onSubscribe={() => handleSubscribeToggle(true)}
          onUnsubscribe={() => handleSubscribeToggle(false)}
          onFavorite={handleFavorite}
          onShare={handleShare}
        />
      </Match>
    </Switch>
  )
}

type ArticleLayoutProps = {
  article: ArticleDetailData
  feed: FeedDetailData
  subscribed: boolean
  favorited: boolean
  sharePending: boolean
  onSubscribe: () => void
  onUnsubscribe: () => void
  onFavorite: () => void
  onShare: (platform: SharePlatform) => void
}

function StandardArticleLayout(props: ArticleLayoutProps) {
  const id = () => props.article.id
  const [generatedSummary, setGeneratedSummary] = createSignal<string | null>(null)
  const [aiPending, setAiPending] = createSignal(false)
  const [aiError, setAiError] = createSignal<string | undefined>()
  let requestSeq = 0

  const summary = () => props.article.aiSummary?.trim() || generatedSummary()

  const generateAiSummary = async (articleId: number) => {
    const requestId = ++requestSeq
    setAiPending(true)
    setAiError(undefined)
    try {
      const result = await postArticleAiSummary(articleId)
      if (requestId !== requestSeq) return
      setGeneratedSummary(result.aiSummary)
      revalidate(articleDetailQuery.keyFor(articleId))
    } catch (error) {
      if (requestId !== requestSeq) return
      setAiError(error instanceof Error ? error.message : 'AI 摘要生成失败')
    } finally {
      if (requestId === requestSeq) setAiPending(false)
    }
  }

  let lastArticleId: number | null = null
  let attemptedArticleId: number | null = null
  createEffect(
    () => ({
      articleId: props.article.id,
      hasSummary: Boolean(props.article.aiSummary?.trim()),
    }),
    (article) => {
      if (lastArticleId !== article.articleId) {
        lastArticleId = article.articleId
        attemptedArticleId = null
        requestSeq += 1
        setGeneratedSummary(null)
        setAiError(undefined)
        setAiPending(false)
      }
      if (article.hasSummary || attemptedArticleId === article.articleId) return
      attemptedArticleId = article.articleId
      void generateAiSummary(article.articleId)
    },
  )

  const { progress, headings } = useReadingProgress({ articleId: id })
  const content = () => props.article.content ?? ''
  const audioEnclosure = () =>
    props.article.enclosure?.type === 'audio/mpeg' ? props.article.enclosure : null

  return (
    <section class="relative isolate py-4 pb-16 sm:py-6 lg:py-8">
      <div class="mx-auto grid max-w-368 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,52rem)_18rem] lg:gap-x-8 xl:grid-cols-[20rem_minmax(0,52rem)_18rem] xl:gap-x-10">
        <aside class="hidden xl:col-start-1 xl:block">
          <div class="sticky top-30 space-y-6 pr-2">
            <ArticleAiSummaryCard
              summary={summary()}
              pending={aiPending()}
              errorMessage={aiError()}
              onRetry={() => void generateAiSummary(props.article.id)}
              layout="aside"
            />
          </div>
        </aside>

        <article class="mx-auto w-full max-w-4xl min-w-0 lg:col-start-2 lg:mx-0">
          <ArticleTitleCard
            title={props.article.title}
            author={props.article.author}
            pubDate={props.article.pubDate}
            feed={props.feed}
          />

          <Separator />

          <div class="mt-8 xl:hidden">
            <ArticleAiSummaryCard
              summary={summary()}
              pending={aiPending()}
              errorMessage={aiError()}
              onRetry={() => void generateAiSummary(props.article.id)}
              layout="inline"
            />
          </div>

          <Show when={audioEnclosure()}>{(audio) => <ArticleAudioCard url={audio().url} />}</Show>

          <ArticleContentCard content={content()} />
        </article>

        <aside class="hidden sm:block lg:col-start-3">
          <div class="sticky top-30 max-h-[calc(100dvh-7rem)] space-y-8 overflow-y-auto pr-1 pl-6">
            <FeedInfoCard
              feed={props.feed}
              subscribed={props.subscribed}
              linkToFeed
              onSubscribe={props.onSubscribe}
              onUnsubscribe={props.onUnsubscribe}
            />
            <ArticleTocCard progress={progress()} headings={headings()} />
            <Separator />
            <ArticleActionButtons
              favorited={props.favorited}
              originalLink={props.article.link}
              sharePending={props.sharePending}
              sharePlatforms={sharePlatforms}
              onFavorite={props.onFavorite}
              onShare={props.onShare}
              direction="column"
              dropdownSide="left"
              dropdownAlign="center"
              class="pt-6"
            />
          </div>
        </aside>
      </div>
    </section>
  )
}

function MediaArticleLayout(props: ArticleLayoutProps) {
  return (
    <section class="relative isolate py-4 pb-16 sm:py-6 lg:py-8">
      <div class="mx-auto grid max-w-376 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,64rem)_18rem] lg:gap-x-8 xl:grid-cols-[minmax(0,68rem)_18rem] xl:gap-x-10">
        <article class="mx-auto w-full max-w-5xl min-w-0 lg:mx-0">
          <ArticleMediaDetail article={props.article} feed={props.feed} />
        </article>

        <aside class="hidden sm:block">
          <div class="sticky top-30 max-h-[calc(100dvh-7rem)] space-y-8 overflow-y-auto pr-1 pl-2">
            <FeedInfoCard
              feed={props.feed}
              subscribed={props.subscribed}
              linkToFeed
              onSubscribe={props.onSubscribe}
              onUnsubscribe={props.onUnsubscribe}
            />
            <Separator />
            <ArticleActionButtons
              favorited={props.favorited}
              originalLink={props.article.link}
              sharePending={props.sharePending}
              sharePlatforms={sharePlatforms}
              onFavorite={props.onFavorite}
              onShare={props.onShare}
              direction="column"
              dropdownSide="left"
              dropdownAlign="center"
              class="pt-2"
            />
          </div>
        </aside>
      </div>
    </section>
  )
}

function ArticleDetailSkeleton() {
  return (
    <>
      <ArticleTitleSkeleton />
      <Separator />
      <ArticleAudioSkeleton />
      <ArticleContentSkeleton />
    </>
  )
}

function ArticleSkeleton() {
  return (
    <section class="relative isolate py-4 pb-16 sm:py-6 lg:py-8">
      <div class="mx-auto grid max-w-368 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,52rem)_18rem] lg:gap-x-8 xl:grid-cols-[20rem_minmax(0,52rem)_18rem] xl:gap-x-10">
        <aside class="hidden xl:col-start-1 xl:block">
          <div class="sticky top-30 pr-2">
            <ArticleAiSummarySkeletonCard layout="aside" />
          </div>
        </aside>

        <article class="mx-auto w-full max-w-4xl min-w-0 lg:col-start-2 lg:mx-0">
          <ArticleDetailSkeleton />
        </article>

        <aside class="hidden sm:block lg:col-start-3">
          <div class="sticky top-30 max-h-[calc(100dvh-7rem)] space-y-8 overflow-y-auto pr-1 pl-6">
            <FeedInfoSkeleton />
            <ArticleTocSkeleton />
            <Separator />
            <ArticleActionsSkeleton />
          </div>
        </aside>
      </div>
    </section>
  )
}
