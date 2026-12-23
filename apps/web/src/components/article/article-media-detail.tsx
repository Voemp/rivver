import { ChevronLeft, ChevronRight, Image as ImageIcon, PlayCircle } from '@lucide/solid'
import { createEffect, createMemo, createSignal, Show } from 'solid-js'

import type { FeedInfo } from '@/components/feed/feed-info-card'

import { ArticleContentCard } from '@/components/article/article-content-card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { contentTypeLabels } from '@/types/content'
import { formatRecentTime } from '@/utils/date'

type MediaArticle = {
  id: number
  title: string | null
  author: string | null
  pubDate: Date | null
  content: string | null
  contentType: 'article' | 'image' | 'video'
  enclosure?: {
    url: string
    type?: string
    length?: number
  } | null
}

type ParsedVideoEmbed =
  | {
      kind: 'iframe'
      src: string
      title?: string | null
      allow?: string | null
      allowFullScreen: boolean
    }
  | {
      kind: 'video'
      src: string
      poster?: string | null
    }
  | {
      kind: 'embed'
      src: string
      type?: string | null
    }

type ParsedMediaContent = {
  images: string[]
  textContent: string | null
  videoEmbed: ParsedVideoEmbed | null
}

type ArticleMediaDetailProps = {
  article: MediaArticle
  feed: FeedInfo
}

const EMPTY_WRAPPER_PATTERN =
  /<(div|section|figure|picture|p|span)[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi
const TAG_PATTERN = /<[^>]+>/g
const WHITESPACE_PATTERN = /\s+/g

function extractMediaFallback(
  content?: string | null,
  enclosure?: MediaArticle['enclosure'],
): ParsedMediaContent {
  const contentValue = content ?? ''
  const imageMatches = Array.from(contentValue.matchAll(/<img\b[^>]*\bsrc=(['"]?)([^'" >]+)\1/gi))
    .map((match) => match[2]?.trim())
    .filter((value): value is string => Boolean(value))
  const enclosureImage =
    enclosure?.type?.startsWith('image/') && enclosure.url ? [enclosure.url] : []
  const images = [...new Set([...imageMatches, ...enclosureImage])]
  const iframeMatch = contentValue.match(/<iframe\b[^>]*\bsrc=(['"]?)([^'" >]+)\1[^>]*>/i)
  const videoMatch = contentValue.match(/<video\b[^>]*\bsrc=(['"]?)([^'" >]+)\1[^>]*>/i)
  const embedMatch = contentValue.match(/<embed\b[^>]*\bsrc=(['"]?)([^'" >]+)\1[^>]*>/i)
  const textContent = contentValue
    .replace(/<(img|iframe|video|embed|source|picture)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(img|iframe|video|embed|source|picture)\b[^>]*\/?>/gi, ' ')
    .replace(EMPTY_WRAPPER_PATTERN, '')
    .trim()

  if (iframeMatch?.[2]) {
    return {
      images,
      textContent,
      videoEmbed: {
        kind: 'iframe',
        src: iframeMatch[2],
        allowFullScreen: /allowfullscreen/i.test(iframeMatch[0]),
      },
    }
  }

  if (videoMatch?.[2]) {
    return {
      images,
      textContent,
      videoEmbed: { kind: 'video', src: videoMatch[2] },
    }
  }

  if (embedMatch?.[2]) {
    return {
      images,
      textContent,
      videoEmbed: { kind: 'embed', src: embedMatch[2] },
    }
  }

  return { images, textContent, videoEmbed: null }
}

function hasMeaningfulText(content: string) {
  return content.replace(TAG_PATTERN, ' ').replace(WHITESPACE_PATTERN, '').length > 0
}

function parseMediaContent(
  content?: string | null,
  enclosure?: MediaArticle['enclosure'],
): ParsedMediaContent {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return extractMediaFallback(content, enclosure)
  }

  const doc = new DOMParser().parseFromString(content ?? '', 'text/html')
  const imageUrls = Array.from(doc.querySelectorAll('img'))
    .map((node) => node.getAttribute('src')?.trim())
    .filter((value): value is string => Boolean(value))
  const enclosureImage =
    enclosure?.type?.startsWith('image/') && enclosure.url ? [enclosure.url] : []
  const images = [...new Set([...imageUrls, ...enclosureImage])]

  const mediaNode = doc.querySelector('iframe, video, embed')
  let videoEmbed: ParsedVideoEmbed | null = null

  if (mediaNode instanceof HTMLIFrameElement && mediaNode.src) {
    videoEmbed = {
      kind: 'iframe',
      src: mediaNode.src,
      title: mediaNode.title,
      allow: mediaNode.getAttribute('allow'),
      allowFullScreen: mediaNode.hasAttribute('allowfullscreen'),
    }
  } else if (mediaNode instanceof HTMLVideoElement) {
    const source = mediaNode.currentSrc || mediaNode.src || mediaNode.querySelector('source')?.src
    if (source) {
      videoEmbed = {
        kind: 'video',
        src: source,
        poster: mediaNode.poster,
      }
    }
  } else if (mediaNode instanceof HTMLEmbedElement && mediaNode.src) {
    videoEmbed = {
      kind: 'embed',
      src: mediaNode.src,
      type: mediaNode.type,
    }
  } else if (mediaNode) {
    const src = mediaNode.getAttribute('src')
    if (src) {
      videoEmbed = {
        kind: mediaNode.tagName.toLowerCase() === 'embed' ? 'embed' : 'iframe',
        src,
        allowFullScreen: mediaNode.hasAttribute('allowfullscreen'),
        allow: mediaNode.getAttribute('allow'),
        title: mediaNode.getAttribute('title'),
      }
    }
  }

  for (const node of doc.querySelectorAll('img, iframe, video, embed, source, picture')) {
    node.remove()
  }

  const textContent = doc.body.innerHTML.replace(EMPTY_WRAPPER_PATTERN, '').trim()

  return {
    images,
    textContent: hasMeaningfulText(textContent) ? textContent : null,
    videoEmbed,
  }
}

function getFeedFallback(title: string) {
  const trimmed = title.trim()
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : 'F'
}

function MediaMetaBlock(props: { article: MediaArticle; feed: FeedInfo; extraLabel: string }) {
  return (
    <header class="mx-auto max-w-3xl pt-1">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium tracking-[0.18em] text-muted-foreground/80 uppercase">
        <span class="inline-flex items-center text-foreground/86">
          {contentTypeLabels[props.article.contentType]}
        </span>
        <span class="h-3 w-px bg-border/70" />
        <span>{props.extraLabel}</span>
      </div>

      <h1 class="mt-3 text-xl leading-8 font-semibold tracking-[-0.02em] text-foreground sm:text-2xl sm:leading-9">
        {props.article.title ?? '未命名内容'}
      </h1>

      <div class="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-3 lg:grid-cols-2">
        <div class="flex min-w-0 items-center gap-3 lg:hidden">
          <Avatar class="size-8 ring-1 ring-border/60">
            <AvatarImage src={props.feed.image ?? undefined} alt={props.feed.title} />
            <AvatarFallback class="text-xs font-semibold">
              {getFeedFallback(props.feed.title)}
            </AvatarFallback>
          </Avatar>
          <div class="min-w-0">
            <p class="text-[11px] font-medium tracking-[0.2em] text-muted-foreground/75 uppercase">
              来源
            </p>
            <p class="truncate text-sm font-medium text-foreground">{props.feed.title}</p>
          </div>
        </div>

        <div>
          <p class="text-[11px] font-medium tracking-[0.2em] text-muted-foreground/75 uppercase">
            Author
          </p>
          <p class="mt-1 text-sm font-medium text-foreground">
            {props.article.author ?? 'Unknown'}
          </p>
        </div>

        <div>
          <p class="text-[11px] font-medium tracking-[0.2em] text-muted-foreground/75 uppercase">
            Published
          </p>
          <p class="mt-1 text-sm font-medium text-foreground">
            {formatRecentTime(props.article.pubDate) || '未知时间'}
          </p>
        </div>
      </div>
    </header>
  )
}

export function ArticleMediaDetail(props: ArticleMediaDetailProps) {
  const parsed = createMemo(() => parseMediaContent(props.article.content, props.article.enclosure))
  const [activeImageIndex, setActiveImageIndex] = createSignal(0)
  const [isImageLoading, setIsImageLoading] = createSignal(false)
  const currentImage = createMemo(() => parsed().images[activeImageIndex()] ?? null)

  createEffect(
    () => [props.article.id, props.article.contentType, currentImage()] as const,
    ([articleId, contentType, image], prev) => {
      if (!prev || prev[0] !== articleId) {
        setActiveImageIndex(0)
      }
      if (contentType !== 'image') {
        setIsImageLoading(false)
      } else {
        setIsImageLoading(Boolean(image))
      }
    },
  )

  const renderVideoEmbed = () => {
    const embed = parsed().videoEmbed
    if (!embed) {
      return (
        <div class="flex size-full flex-col items-center justify-center gap-3 text-muted-foreground">
          <PlayCircle class="size-11" />
          <p class="text-sm">当前内容没有可展示的视频</p>
        </div>
      )
    }

    if (embed.kind === 'iframe') {
      return (
        <iframe
          src={embed.src}
          title={embed.title ?? props.article.title ?? '视频内容'}
          allow={embed.allow ?? undefined}
          allowfullscreen={embed.allowFullScreen}
          referrerpolicy="no-referrer"
          class="size-full border-0"
        />
      )
    }

    if (embed.kind === 'video') {
      return (
        <video
          src={embed.src}
          poster={embed.poster ?? undefined}
          controls
          playsinline
          class="size-full bg-black object-contain"
        />
      )
    }

    return <embed src={embed.src} type={embed.type ?? undefined} class="size-full" />
  }

  return (
    <Show
      when={props.article.contentType === 'image'}
      fallback={
        <section class="space-y-5">
          <div class="mx-auto max-w-5xl">
            <div class="overflow-hidden bg-muted/24">
              <div class="aspect-video overflow-hidden rounded-xl border bg-muted/35">
                {renderVideoEmbed()}
              </div>
            </div>
          </div>

          <MediaMetaBlock article={props.article} feed={props.feed} extraLabel="视频内容" />

          <Show when={parsed().textContent}>
            {(text) => (
              <ArticleContentCard
                content={text()}
                class="mt-0"
                contentClass="[&_p]:my-4 [&_h1]:mt-10 [&_h2]:mt-10 [&_h3]:mt-8"
              />
            )}
          </Show>
        </section>
      }
    >
      <section class="space-y-5">
        <div class="mx-auto max-w-5xl">
          <div class="relative overflow-hidden bg-muted/24">
            <div class="absolute top-4 left-4 z-10 bg-background/88 px-2.5 py-1 text-xs font-medium text-foreground/88">
              {parsed().images.length > 0
                ? `${activeImageIndex() + 1} / ${parsed().images.length}`
                : '暂无图片'}
            </div>

            <div class="relative flex h-92 items-center justify-center overflow-hidden rounded-xl border bg-[radial-gradient(circle_at_top,rgba(148,163,184,0.14),transparent_58%)] px-4 py-8 sm:h-124 sm:px-8 lg:h-152">
              <Show
                when={currentImage()}
                keyed
                fallback={
                  <div class="flex flex-col items-center gap-3 text-muted-foreground">
                    <ImageIcon class="size-10" />
                    <p class="text-sm">当前内容没有可展示的图片</p>
                  </div>
                }
              >
                {(image) => (
                  <>
                    <img
                      src={image}
                      alt={props.article.title ?? '图片内容'}
                      referrerpolicy="no-referrer"
                      decoding="async"
                      onLoad={() => setIsImageLoading(false)}
                      onError={() => setIsImageLoading(false)}
                      class={cn(
                        'h-full w-full object-contain transition-opacity duration-250',
                        isImageLoading() ? 'opacity-0' : 'opacity-100',
                      )}
                    />
                    <Show when={isImageLoading()}>
                      <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/72 backdrop-blur-[1px]">
                        <Spinner class="size-5 text-muted-foreground" />
                        <p class="text-sm text-muted-foreground">图片加载中</p>
                      </div>
                    </Show>
                  </>
                )}
              </Show>

              <Show when={parsed().images.length > 1}>
                <Button
                  variant="outline"
                  size="icon-lg"
                  class="absolute left-4 rounded-full border-border/60 bg-background/88 sm:left-6"
                  onClick={() =>
                    setActiveImageIndex(
                      (index) => (index - 1 + parsed().images.length) % parsed().images.length,
                    )
                  }
                  aria-label="上一张"
                >
                  <ChevronLeft class="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon-lg"
                  class="absolute right-4 rounded-full border-border/60 bg-background/88 sm:right-6"
                  onClick={() =>
                    setActiveImageIndex((index) => (index + 1) % parsed().images.length)
                  }
                  aria-label="下一张"
                >
                  <ChevronRight class="size-4" />
                </Button>
              </Show>
            </div>
          </div>
        </div>

        <MediaMetaBlock
          article={props.article}
          feed={props.feed}
          extraLabel={
            parsed().images.length > 1 ? `共 ${parsed().images.length} 张图片` : '单张图片'
          }
        />

        <Show when={parsed().textContent}>
          {(text) => (
            <ArticleContentCard
              content={text()}
              class="mt-0"
              contentClass="[&_p]:my-4 [&_h1]:mt-10 [&_h2]:mt-10 [&_h3]:mt-8"
            />
          )}
        </Show>
      </section>
    </Show>
  )
}
