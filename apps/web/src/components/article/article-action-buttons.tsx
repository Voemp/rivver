import { ExternalLink, Heart, Share2 } from '@lucide/solid'
import { dynamicComponent, For } from 'solid-js'

import type { IconType } from '@/types/icon.ts'

import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { cn } from '@/lib/utils'

export type SharePlatform = 'copy' | 'x' | 'weibo' | 'telegram'

export type SharePlatformItem = {
  key: SharePlatform
  label: string
  icon: IconType
}

type ArticleActionButtonsProps = {
  favorited: boolean | undefined
  originalLink?: string | null
  sharePending: boolean
  sharePlatforms: SharePlatformItem[]
  onFavorite: () => void
  onShare: (platform: SharePlatform) => void
  direction?: 'row' | 'column'
  dropdownSide?: 'top' | 'right' | 'bottom' | 'left'
  dropdownAlign?: 'start' | 'center' | 'end'
  class?: string
}

const buttonClassName =
  'h-10 w-10 rounded-full border-border/70 bg-background/80 shadow-none hover:bg-accent/50 supports-[backdrop-filter]:bg-background/65'

export function ArticleActionButtons(props: ArticleActionButtonsProps) {
  const favorited = () => props.favorited ?? false

  return (
    <div
      class={cn(
        'flex gap-4',
        props.direction === 'column' ? 'flex-col items-start' : 'items-center',
        props.class,
      )}
    >
      <Button
        size="icon-lg"
        variant="outline"
        class={buttonClassName}
        onClick={() => props.onFavorite()}
        aria-label={favorited() ? '已收藏' : '收藏'}
        title={favorited() ? '已收藏' : '收藏'}
      >
        <Heart class="size-4" fill={favorited() ? 'currentColor' : 'none'} />
      </Button>

      <Button
        size="icon-lg"
        variant="outline"
        class={buttonClassName}
        disabled={!props.originalLink}
        onClick={() => {
          if (!props.originalLink) return
          window.open(props.originalLink, '_blank', 'noopener,noreferrer')
        }}
        aria-label="阅读原文"
        title={props.originalLink ? '阅读原文' : '暂无原文链接'}
      >
        <ExternalLink class="size-4" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          class={buttonVariants({
            size: 'icon-lg',
            variant: 'outline',
            className: buttonClassName,
          })}
          disabled={props.sharePending}
          aria-label="分享"
          title="分享"
        >
          <Share2 class="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={props.dropdownSide ?? 'top'}
          align={props.dropdownAlign ?? 'end'}
          class="w-56 rounded-xl border-border/70 p-2 shadow-sm"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>分享菜单</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <For each={props.sharePlatforms}>
              {(item) => {
                const PlatformIcon = dynamicComponent(() => item.icon)
                return (
                  <DropdownMenuItem
                    onSelect={() => props.onShare(item.key)}
                    class="cursor-pointer rounded-xl py-2.5"
                  >
                    <PlatformIcon class="size-4" />
                    {item.label}
                  </DropdownMenuItem>
                )
              }}
            </For>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function ArticleActionsSkeleton() {
  return (
    <div class="flex flex-col items-start gap-4 pt-6">
      <Skeleton class="size-10 rounded-full" />
      <Skeleton class="size-10 rounded-full" />
      <Skeleton class="size-10 rounded-full" />
    </div>
  )
}
