import { LogOut, Rss, Search, Star, UserRound } from '@lucide/solid'
import { useLocation, useNavigate } from '@solidjs/router'
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js'

import rivverLogo from '@/assets/rivver_logo.svg'
import rivverText from '@/assets/rivver_text.svg'
import { AuthDialog } from '@/components/auth/auth-dialog'
import { SettingsDialog } from '@/components/profile/settings-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator.tsx'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import { type ContentType, contentTypeLabels, contentTypeOptions } from '@/types/content'

const parseContentType = (value: string | string[] | undefined): ContentType | null => {
  if (typeof value !== 'string') return null
  return contentTypeOptions.includes(value as ContentType) ? (value as ContentType) : null
}

const navItemClassName = (active: boolean) =>
  cn(
    'relative inline-flex shrink-0 items-center gap-1.5 px-3 py-3 text-sm leading-none font-medium whitespace-nowrap transition-colors',
    'after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:w-0 after:-translate-x-1/2 after:rounded-full after:transition-all after:duration-300',
    active
      ? 'text-foreground after:w-6 after:bg-primary'
      : 'text-muted-foreground hover:text-foreground hover:after:w-4 hover:after:bg-border',
  )

const filterItemClassName = (active: boolean) =>
  cn(
    'inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
    active
      ? 'bg-foreground text-background'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )

export function AppHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useAuth()
  const [settingsOpen, setSettingsOpen] = createSignal(false)
  const [searchOpen, setSearchOpen] = createSignal(false)
  const [searchValue, setSearchValue] = createSignal('')

  let searchForm: HTMLFormElement | undefined
  let searchArea: HTMLDivElement | undefined
  let searchInput: HTMLInputElement | undefined

  const isSearchPage = () => location.pathname.startsWith('/search')
  const currentQuery = createMemo(() => {
    const params = new URLSearchParams(location.search)
    return { q: params.get('q') ?? '', type: params.get('type') ?? undefined }
  })
  const searchQuery = createMemo(() => currentQuery().q.trim())
  const activeContentType = createMemo(() =>
    location.pathname === '/' ? parseContentType(currentQuery().type) : null,
  )
  const showHomeFilters = () => location.pathname === '/'
  const favoritesActive = () => location.pathname.startsWith('/favorites')
  const subscriptionsActive = () => location.pathname.startsWith('/subscriptions')

  createEffect(
    () => [isSearchPage(), searchQuery()] as const,
    ([onSearch, query]) => {
      if (onSearch) {
        setSearchValue(query)
      } else {
        setSearchOpen(false)
        setSearchValue('')
      }
    },
  )

  createEffect(
    () => searchOpen(),
    (open) => {
      if (open) {
        searchInput?.focus()
        searchInput?.select()
      }
    },
  )

  createEffect(
    () => searchOpen(),
    (open) => {
      if (!open) return

      const handlePointerDown = (event: MouseEvent) => {
        const target = event.target
        if (!(target instanceof Node)) return
        if (searchForm?.contains(target)) return
        if (searchArea?.contains(target)) return
        setSearchOpen(false)
      }

      document.addEventListener('mousedown', handlePointerDown)
      return () => document.removeEventListener('mousedown', handlePointerDown)
    },
  )

  const handleSearchSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    const nextQuery = searchValue().trim()
    setSearchOpen(false)
    navigate(nextQuery ? `/search?q=${encodeURIComponent(nextQuery)}` : '/search')
  }

  const openSearch = () => {
    setSearchOpen(true)
    setSearchValue(searchQuery())
  }

  return (
    <>
      <header class="sticky top-0 z-30 border-b border-border/70 bg-card/86 backdrop-blur supports-backdrop-filter:bg-card/78">
        <div class="mx-auto flex w-full max-w-420 items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div class="inline-flex flex-1 items-center justify-start rounded-xl text-foreground transition-colors">
            <a href="/" class="inline-flex">
              <img src={rivverLogo} alt="rivver_logo" class="h-8" />
              <img src={rivverText} alt="rivver_text" class="block h-8 sm:hidden" />
            </a>
            <Show when={showHomeFilters()}>
              <div class="ml-4 hidden items-center gap-1.5 sm:flex">
                <For each={contentTypeOptions}>
                  {(type) => (
                    <a
                      href={`/?type=${type}`}
                      class={filterItemClassName(activeContentType() === type)}
                    >
                      {contentTypeLabels[type]}
                    </a>
                  )}
                </For>
              </div>
            </Show>
          </div>

          <div class="hidden h-10 min-w-0 shrink-0 sm:block sm:w-[20rem]">
            <Show
              when={searchOpen()}
              fallback={
                <div class="flex h-10 items-center justify-center">
                  <img src={rivverText} alt="rivver_text" class="h-10" />
                </div>
              }
            >
              <form
                ref={(el) => {
                  searchForm = el
                }}
                onSubmit={handleSearchSubmit}
                class="relative h-10"
              >
                <Input
                  ref={(el) => {
                    searchInput = el
                  }}
                  value={searchValue()}
                  onValueChange={(value) => {
                    setSearchValue(value)
                  }}
                  placeholder="搜索文章"
                  class="h-10 rounded-full border-border/70 bg-background/90 pr-12 pl-4 text-sm shadow-none"
                />
                <button
                  type="submit"
                  class="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="提交搜索"
                >
                  <Search class="size-4" />
                </button>
              </form>
            </Show>
          </div>

          <div
            ref={(el) => {
              searchArea = el
            }}
            class="flex h-4 flex-1 items-center justify-end gap-2"
          >
            <Show when={!isSearchPage()}>
              <button
                type="button"
                class="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={openSearch}
                aria-label="搜索文章"
              >
                <Search class="size-4" />
              </button>
              <Separator orientation="vertical" class="opacity-50" />
            </Show>

            <Show
              when={auth.session()?.user}
              fallback={
                <Button
                  size="sm"
                  class="cursor-pointer"
                  onClick={() => auth.openAuthDialog('sign-in')}
                >
                  登录 / 注册
                </Button>
              }
            >
              {(user) => (
                <>
                  <a href="/favorites" class={navItemClassName(favoritesActive())}>
                    <Star class="size-4" />
                    收藏
                  </a>
                  <Separator orientation="vertical" class="opacity-50" />
                  <a href="/subscriptions" class={navItemClassName(subscriptionsActive())}>
                    <Rss class="size-4" />
                    订阅
                  </a>
                  <Separator orientation="vertical" class="mr-4 opacity-50" />

                  <DropdownMenu>
                    <DropdownMenuTrigger
                      class="inline-flex h-auto w-auto cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="打开用户菜单"
                    >
                      <Avatar class="size-9 ring-1 ring-border/70">
                        <AvatarImage src={user().image ?? undefined} alt={user().name} />
                        <AvatarFallback>{user().name.slice(0, 1).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" class="w-40 rounded-2xl p-2">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel class="truncate">{user().name}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          class="cursor-pointer rounded-xl py-2.5"
                          onSelect={() => setSettingsOpen(true)}
                        >
                          <UserRound class="size-4" />
                          用户设置
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          class="cursor-pointer rounded-xl py-2.5"
                          onSelect={() => void auth.signOut()}
                        >
                          <LogOut class="size-4" />
                          退出登录
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
            </Show>
          </div>
        </div>
      </header>

      <AuthDialog
        open={auth.authDialogOpen()}
        onOpenChange={(open) => {
          if (!open) auth.closeAuthDialog()
        }}
      />
      <SettingsDialog open={settingsOpen()} onOpenChange={setSettingsOpen} />
    </>
  )
}
