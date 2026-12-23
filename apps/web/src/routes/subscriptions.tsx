import type { Treaty } from '@elysia/eden'

import { Plus } from '@lucide/solid'
import { defineFileRoute } from '@solidjs/router/fs'
import {
  action,
  createOptimistic,
  createOptimisticStore,
  createSignal,
  Errored,
  For,
  Loading,
} from 'solid-js'
import { z } from 'zod'

import type { appClient } from '@/api/client.ts'

import {
  deleteSubscription,
  postSubscription,
  revalidateFeedState,
  revalidateSubscriptions,
  subscriptionListQuery,
} from '@/api/queries'
import { FeedInfoCard, FeedInfoSkeleton } from '@/components/feed/feed-info-card'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/use-auth'

type SubscriptionItem = Treaty.Data<typeof appClient.subscription.get>[number]
type SubscriptionRow = SubscriptionItem & { subscribed: boolean }

const normalizeUrl = (value: string) => value.replace(/\/+$/, '')

const subscriptionSchema = z.object({
  url: z
    .url('请输入有效的订阅链接')
    .trim()
    .min(1, '请输入订阅链接')
    .transform((value) => normalizeUrl(value)),
  title: z.string().trim().optional(),
})

export const route = defineFileRoute('/subscriptions')

export default function SubscriptionsPage() {
  return (
    <Errored fallback={(_, reset) => <ErrorState onRetry={reset} />}>
      <Loading fallback={<SubscriptionsSkeleton />}>
        <SubscriptionsContent />
      </Loading>
    </Errored>
  )
}

function SubscriptionsContent() {
  const auth = useAuth()
  const [subscriptions, setSubscriptions] = createOptimisticStore(
    () =>
      subscriptionListQuery().then((items) => items.map((item) => ({ ...item, subscribed: true }))),
    [] as SubscriptionRow[],
  )
  const [addPending, setAddPending] = createOptimistic(false)
  const [dialogOpen, setDialogOpen] = createSignal(false)
  const [urlInput, setUrlInput] = createSignal('')
  const [titleInput, setTitleInput] = createSignal('')
  const [urlError, setUrlError] = createSignal<string | undefined>()
  let mutating = false

  const toggleSubscription = action(function* (feed: SubscriptionRow, next: boolean) {
    setSubscriptions((list) => {
      const row = list.find((item) => item.id === feed.id)
      if (!row) return
      row.subscribed = next
      row.subscriberCount = Math.max(0, row.subscriberCount + (next ? 1 : -1))
    })
    try {
      if (next) {
        yield postSubscription({ url: feed.url, title: feed.title })
      } else {
        yield deleteSubscription(feed.id)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '操作失败')
      return
    }
    revalidateFeedState(feed.id)
    revalidateSubscriptions()
    yield subscriptionListQuery()
  })

  const addSubscription = action(function* (payload: { url: string; title?: string | null }) {
    setAddPending(true)
    yield postSubscription(payload)
    revalidateSubscriptions()
    yield subscriptionListQuery()
  })

  const handleSubscribeToggle = (feed: SubscriptionRow, next: boolean) => {
    if (!auth.ensureAuthed() || mutating) return
    mutating = true
    void toggleSubscription(feed, next)
      .catch(() => {})
      .finally(() => {
        mutating = false
      })
  }

  const resetForm = () => {
    setUrlInput('')
    setTitleInput('')
    setUrlError(undefined)
  }

  const handleDialogChange = (open: boolean) => {
    setDialogOpen(open)
    if (!open) resetForm()
  }

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (!auth.ensureAuthed()) return

    const parsed = subscriptionSchema.safeParse({ url: urlInput(), title: titleInput() })
    if (!parsed.success) {
      const issue = parsed.error.issues.find((item) => item.path[0] === 'url')
      setUrlError(issue?.message ?? '请输入有效的订阅链接')
      return
    }

    setUrlError(undefined)
    try {
      const title = parsed.data.title?.trim()
      await addSubscription({ url: parsed.data.url, title: title || undefined })
      toast.success('订阅成功')
      handleDialogChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '订阅失败')
    }
  }

  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-1">
          <p class="text-xs tracking-[0.16em] text-muted-foreground uppercase">Subscriptions</p>
          <h1 class="text-2xl font-semibold tracking-tight text-foreground">全部订阅</h1>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus class="size-4" />
          添加订阅
        </Button>
      </div>

      {subscriptions.length === 0 ? (
        <EmptyState
          title="暂无订阅"
          description="添加你关注的订阅源，最新内容会第一时间推送给你。"
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus class="size-4" />
              添加订阅
            </Button>
          }
        />
      ) : (
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <For each={subscriptions} keyed={(item) => item.id}>
            {(item) => (
              <div class="rounded-2xl border border-border/60 bg-card/80 px-4 pt-4">
                <FeedInfoCard
                  feed={item()}
                  subscribed={item().subscribed}
                  linkToFeed
                  onSubscribe={() => handleSubscribeToggle(item(), true)}
                  onUnsubscribe={() => handleSubscribeToggle(item(), false)}
                />
              </div>
            )}
          </For>
        </div>
      )}

      <Dialog open={dialogOpen()} onOpenChange={handleDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加订阅</DialogTitle>
            <DialogDescription>粘贴订阅源地址，系统会自动解析内容。</DialogDescription>
          </DialogHeader>

          <form class="grid gap-4" onSubmit={handleSubmit}>
            <Field invalid={!!urlError()} class="grid gap-2">
              <FieldLabel for="subscription-url">订阅地址</FieldLabel>
              <Input
                id="subscription-url"
                placeholder="https://example.com/rss"
                value={urlInput()}
                onValueChange={(value) => {
                  setUrlInput(value)
                }}
                aria-invalid={urlError() ? 'true' : undefined}
              />
              {urlError() ? <p class="text-xs text-destructive">{urlError()}</p> : null}
            </Field>

            <Field class="grid gap-2">
              <FieldLabel for="subscription-title">订阅名称（可选）</FieldLabel>
              <Input
                id="subscription-title"
                placeholder="例如：产品更新"
                value={titleInput()}
                onValueChange={(value) => {
                  setTitleInput(value)
                }}
              />
            </Field>

            <DialogFooter class="mt-2">
              <Button type="button" variant="outline" onClick={() => handleDialogChange(false)}>
                取消
              </Button>
              <Button type="submit" disabled={addPending()}>
                {addPending() ? '添加中...' : '添加订阅'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}

function SubscriptionsSkeleton() {
  return (
    <section class="mx-auto w-full max-w-6xl space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-2">
          <Skeleton class="h-3 w-24 rounded-none" />
          <Skeleton class="h-7 w-28 rounded-none" />
        </div>
        <Skeleton class="h-9 w-28 rounded-full" />
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 6 }).map(() => (
          <div class="rounded-2xl border border-border/50 bg-card/70 px-4 pt-4">
            <FeedInfoSkeleton />
          </div>
        ))}
      </div>
    </section>
  )
}
