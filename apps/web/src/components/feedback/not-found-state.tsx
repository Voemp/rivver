import { MapPinOff } from '@lucide/solid'

import { buttonVariants } from '@/components/ui/button'

type NotFoundStateProps = {
  title?: string
  message?: string
  homeLabel?: string
}

export function NotFoundState(props: NotFoundStateProps) {
  return (
    <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-background via-card to-muted/30 px-6 py-14 text-center">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.12),transparent_55%)]"
      />
      <div class="relative flex max-w-md flex-col items-center gap-3">
        <div class="flex h-14 w-14 items-center justify-center rounded-full border border-border/60 bg-background/70 shadow-sm">
          <MapPinOff class="h-7 w-7 text-muted-foreground" />
        </div>
        <h3 class="text-lg font-semibold">{props.title ?? '页面不存在'}</h3>
        <p class="text-sm text-muted-foreground">
          {props.message ?? '你访问的页面可能已被移动或删除。'}
        </p>
        <a href="/" class={buttonVariants({ className: 'mt-2' })}>
          {props.homeLabel ?? '返回首页'}
        </a>
      </div>
    </div>
  )
}
