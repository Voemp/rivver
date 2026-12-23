import { AlertCircle } from '@lucide/solid'

import { buttonVariants } from '@/components/ui/button'

type ErrorStateProps = {
  title?: string
  message?: string
  retryLabel?: string
  homeLabel?: string
  onRetry?: () => void
}

export function ErrorState(props: ErrorStateProps) {
  const showRetry = () => typeof props.onRetry === 'function'

  return (
    <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-background via-card to-destructive/5 px-6 py-14 text-center">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.16),transparent_55%)]"
      />
      <div class="relative flex max-w-md flex-col items-center gap-3">
        <div class="flex h-14 w-14 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 shadow-sm">
          <AlertCircle class="h-7 w-7 text-destructive" />
        </div>
        <h3 class="text-lg font-semibold">{props.title ?? '加载失败'}</h3>
        <p class="text-sm text-muted-foreground">{props.message ?? '请求未完成，请稍后重试。'}</p>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          {showRetry() ? (
            <button type="button" class={buttonVariants()} onClick={() => props.onRetry?.()}>
              {props.retryLabel ?? '重试'}
            </button>
          ) : null}
          <a href="/" class={buttonVariants({ variant: showRetry() ? 'outline' : 'default' })}>
            {props.homeLabel ?? '返回首页'}
          </a>
        </div>
      </div>
    </div>
  )
}
