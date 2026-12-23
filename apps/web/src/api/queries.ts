import { query, revalidate } from '@solidjs/router'

import type { ContentType } from '@/types/content'

import { appClient, unwrapResponse } from '@/api/client'
import { env } from '@/config/env'

const DEFAULT_LIMIT = env.articleListPageSize

export const fetchPopularList = async (
  offset: number,
  limit = DEFAULT_LIMIT,
  contentType?: ContentType,
) =>
  unwrapResponse(
    appClient.article.popular.get({ query: { offset, limit, contentType } }),
    'Failed to load popular articles',
  )

export const fetchRecommendationList = async (
  offset: number,
  limit = DEFAULT_LIMIT,
  contentType?: ContentType,
) =>
  unwrapResponse(
    appClient.article.recommendation.get({ query: { offset, limit, contentType } }),
    'Failed to load recommendations',
  )

export const popularArticlesQuery = query(
  (offset: number, limit: number, contentType?: ContentType) =>
    fetchPopularList(offset, limit, contentType),
  'article:popular',
)

export const recommendationArticlesQuery = query(
  (offset: number, limit: number, contentType?: ContentType) =>
    fetchRecommendationList(offset, limit, contentType),
  'article:recommendation',
)

export const favoritesQuery = query(
  (offset: number = 0, limit: number = 50) =>
    unwrapResponse(
      appClient.article.favorites.get({ query: { offset, limit } }),
      'Failed to load favorites',
    ),
  'article:favorites',
)

export const articleDetailQuery = query(
  (id: number) => unwrapResponse(appClient.article({ id }).get(), 'Failed to load article details'),
  'article:detail',
)

export const searchArticles = async (
  q: string,
  offset = 0,
  limit = 24,
  contentType?: ContentType,
) =>
  unwrapResponse(
    appClient.article.search.get({ query: { q, offset, limit, contentType } }),
    'Failed to search articles',
  )

export const articleSearchQuery = query(
  (q: string, offset = 0, limit = 24, contentType?: ContentType) =>
    searchArticles(q, offset, limit, contentType),
  'article:search',
)

export const postArticleAiSummary = async (id: number) =>
  unwrapResponse(appClient.article({ id })['ai-summary'].post(), 'Failed to generate AI summary')

export const feedDetailQuery = query(
  (id: number) => unwrapResponse(appClient.feed({ id }).get(), 'Failed to load feed details'),
  'feed:detail',
)

export const feedPopularQuery = query(
  (limit: number = 6, contentType?: ContentType) =>
    unwrapResponse(
      appClient.feed.popular.get({ query: { limit, contentType } }),
      'Failed to load popular feeds',
    ),
  'feed:popular',
)

export const articleFavoriteQuery = query(
  (id: number) =>
    unwrapResponse(appClient.article({ id }).favorite.get(), 'Failed to load favorite status'),
  'article:favorite',
)

export const feedSubscriptionQuery = query(
  (id: number) =>
    unwrapResponse(appClient.feed({ id }).subscription.get(), 'Failed to load subscription status'),
  'feed:subscription',
)

export const feedArticlesQuery = query(
  (id: number, offset: number = 0, limit: number = DEFAULT_LIMIT, contentType?: ContentType) =>
    unwrapResponse(
      appClient.feed({ id }).articles.get({ query: { offset, limit, contentType } }),
      'Failed to load feed articles',
    ),
  'feed:articles',
)

export const subscriptionListQuery = query(
  () => unwrapResponse(appClient.subscription.get(), 'Failed to load subscriptions'),
  'subscription:list',
)

export const postFavorite = async (id: number) =>
  unwrapResponse(appClient.article({ id }).favorite.post(), 'Failed to favorite article')

export const deleteFavorite = async (id: number) =>
  unwrapResponse(appClient.article({ id }).favorite.delete(), 'Failed to unfavorite article')

export const postArticleShare = async (id: number) =>
  unwrapResponse(appClient.article({ id }).share.post(), 'Failed to record share event')

export const postArticleClick = async (id: number) =>
  unwrapResponse(appClient.article({ id }).click.post(), 'Failed to record click event')

export const postReadProgress = async (id: number, progress: number) =>
  unwrapResponse(
    appClient.article({ id })['read-progress'].post({ progress }),
    'Failed to record reading progress',
  )

export const postSubscription = async (payload: { url: string; title?: string | null }) =>
  unwrapResponse(appClient.subscription.post({ ...payload }), 'Failed to subscribe')

export const deleteSubscription = async (feedId: number) =>
  unwrapResponse(appClient.subscription.delete({ feedId }), 'Failed to unsubscribe')

export type ProfileData = {
  userId: string
  avatarUrl: string | null
  createdAt: Date
  updatedAt: Date
}

export const putAvatar = async (file: File) =>
  unwrapResponse<ProfileData>(appClient.profile.avatar.put({ file }), 'Failed to update avatar')

export const revalidateFavorite = (id: number) => revalidate(articleFavoriteQuery.keyFor(id))

export const revalidateFeedState = (feedId: number) =>
  revalidate([feedDetailQuery.keyFor(feedId), feedSubscriptionQuery.keyFor(feedId)])

export const revalidateSubscriptions = () => revalidate(subscriptionListQuery.key)
