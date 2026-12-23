import { createEffect, createSignal } from 'solid-js'

import { postReadProgress } from '@/api/queries'
import { env } from '@/config/env'

type UseReadingProgressParams = {
  articleId: () => number
}

type HeadingProgressItem = {
  id: string
  text: string
  level: number
  progress: number
  active: boolean
}

const SCROLL_IDLE_MS = 1200
const MIN_PROGRESS_DELTA = 2

const clampProgress = (value: number) => Math.max(0, Math.min(100, Math.round(value)))

const buildReadProgressUrl = (articleId: number) =>
  `${env.apiBaseUrl}/article/${articleId}/read-progress`

export const useReadingProgress = (params: UseReadingProgressParams) => {
  const [progress, setProgress] = createSignal(0)
  const [headings, setHeadings] = createSignal<HeadingProgressItem[]>([])

  createEffect(
    () => params.articleId(),
    (articleId) => {
      let latestProgress = 0
      let lastSentProgress = -1
      let idleTimer: number | null = null
      let inFlight = false
      let queuedProgress: number | null = null
      let unmounted = false

      const sendProgress = async (value: number, force = false) => {
        const normalized = clampProgress(value)
        const delta = Math.abs(normalized - lastSentProgress)

        if (!force && normalized !== 100 && lastSentProgress >= 0 && delta < MIN_PROGRESS_DELTA) {
          return
        }

        if (inFlight) {
          queuedProgress = normalized
          return
        }

        let current: number | null = normalized
        while (current !== null) {
          inFlight = true
          try {
            await postReadProgress(articleId, current)
            lastSentProgress = current
          } catch {
            // 进度上报失败时静默降级，避免影响阅读体验。
          } finally {
            inFlight = false
          }

          const queued = queuedProgress
          queuedProgress = null
          if (queued !== null && queued !== lastSentProgress && !unmounted) {
            current = queued
            continue
          }
          current = null
        }
      }

      const flushOnPageLeave = (value: number) => {
        const normalized = clampProgress(value)
        if (normalized === lastSentProgress) return

        const payload = JSON.stringify({ progress: normalized })
        const endpoint = buildReadProgressUrl(articleId)

        let beaconSent = false
        if (typeof navigator.sendBeacon === 'function') {
          beaconSent = navigator.sendBeacon(
            endpoint,
            new Blob([payload], { type: 'application/json' }),
          )
        }

        if (!beaconSent) {
          void fetch(endpoint, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(() => {})
        }

        lastSentProgress = normalized
      }

      const contentRoot = document.querySelector('article')
      if (!contentRoot) return

      const titleNodes = Array.from(contentRoot.querySelectorAll<HTMLHeadingElement>('h1, h2, h3'))
      const initialHeadings: HeadingProgressItem[] = titleNodes.map((node, index) => {
        if (!node.id) {
          node.id = `heading-${index}`
        }
        return {
          id: node.id,
          text: node.innerText,
          level: Number(node.tagName[1]),
          progress: 0,
          active: false,
        }
      })

      const updateHeadingProgress = (initial?: HeadingProgressItem[]) => {
        const viewportOffset = window.innerHeight * 0.24
        const base = initial ?? headings()
        if (base.length === 0) return

        setHeadings(
          base.map((heading, index) => {
            const node = document.getElementById(heading.id)
            if (!node) return heading

            const currentTop = node.getBoundingClientRect().top + window.scrollY
            const nextHeading = base[index + 1]
            const nextNode = nextHeading ? document.getElementById(nextHeading.id) : null
            const nextTop = nextNode
              ? nextNode.getBoundingClientRect().top + window.scrollY
              : document.documentElement.scrollHeight - window.innerHeight + viewportOffset

            const range = Math.max(nextTop - currentTop, 1)
            const raw = ((window.scrollY + viewportOffset - currentTop) / range) * 100
            const itemProgress = Math.max(0, Math.min(100, Math.round(raw)))

            return {
              ...heading,
              progress: itemProgress,
              active: itemProgress > 0 && itemProgress < 100,
            }
          }),
        )
      }

      const scheduleIdleSend = () => {
        if (idleTimer !== null) window.clearTimeout(idleTimer)
        idleTimer = window.setTimeout(() => {
          void sendProgress(latestProgress)
        }, SCROLL_IDLE_MS)
      }

      const updateReadingProgress = (initial?: HeadingProgressItem[]) => {
        const scrollTop = window.scrollY
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
        const next =
          scrollHeight <= 0
            ? 100
            : Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100)))
        setProgress(next)
        latestProgress = next
        updateHeadingProgress(initial)
      }

      const onScroll = () => {
        updateReadingProgress()
        scheduleIdleSend()
      }

      const onResize = () => {
        updateReadingProgress()
        scheduleIdleSend()
      }

      const flushForLeave = () => {
        if (idleTimer !== null) {
          window.clearTimeout(idleTimer)
          idleTimer = null
        }
        flushOnPageLeave(latestProgress)
      }

      const onVisibilityChange = () => {
        if (document.visibilityState === 'hidden') flushForLeave()
      }

      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize)
      window.addEventListener('visibilitychange', onVisibilityChange)
      window.addEventListener('pagehide', flushForLeave)
      window.addEventListener('beforeunload', flushForLeave)

      updateReadingProgress(initialHeadings)

      return () => {
        unmounted = true
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('visibilitychange', onVisibilityChange)
        window.removeEventListener('pagehide', flushForLeave)
        window.removeEventListener('beforeunload', flushForLeave)

        if (idleTimer !== null) {
          window.clearTimeout(idleTimer)
          idleTimer = null
        }

        void sendProgress(latestProgress, true)
      }
    },
  )

  return { progress, headings }
}
