import { createEffect, createSignal } from 'solid-js'

type UseInfiniteScrollParams = {
  disabled: () => boolean
  onLoadMore: () => void
}

export const useInfiniteScroll = (params: UseInfiniteScrollParams) => {
  const [target, setTarget] = createSignal<HTMLDivElement | null>(null)

  createEffect(
    () => [target(), params.disabled()] as const,
    ([node, disabled]) => {
      if (!node || disabled) return

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            params.onLoadMore()
          }
        },
        { threshold: 0.1 },
      )

      observer.observe(node)

      return () => observer.disconnect()
    },
  )

  return { targetRef: (element: HTMLDivElement | null) => setTarget(element) }
}
