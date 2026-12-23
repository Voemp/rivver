import { Pencil } from '@lucide/solid'
import { revalidate } from '@solidjs/router'
import { cropImage } from '@ui-sdk/solid/image'
import {
  ImageCropper,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
  type ImageCrop,
} from '@ui-sdk/solid/image-cropper'
import { createEffect, createSignal, Show } from 'solid-js'

import { authClient } from '@/api/auth-client.ts'
import { putAvatar } from '@/api/queries'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'
import { env } from '@/config/env.ts'
import { useAuth } from '@/hooks/use-auth.tsx'

type SettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsDialog(props: SettingsDialogProps) {
  const auth = useAuth()
  const [usernameInput, setUsernameInput] = createSignal('')
  const [usernamePending, setUsernamePending] = createSignal(false)
  const [avatarDialogOpen, setAvatarDialogOpen] = createSignal(false)
  const [avatarFile, setAvatarFile] = createSignal<File | null>(null)
  const [avatarPreview, setAvatarPreview] = createSignal<string | null>(null)
  const [crop, setCrop] = createSignal<ImageCrop | undefined>()
  const [avatarPending, setAvatarPending] = createSignal(false)

  const user = () => auth.session()?.user
  const displayName = () => user()?.name || '未设置用户名'
  const email = () => user()?.email || '暂无邮箱'

  createEffect(
    () => avatarFile(),
    (file) => {
      if (!file) {
        setAvatarPreview(null)
        return
      }

      const url = URL.createObjectURL(file)
      setAvatarPreview(url)
      setCrop(undefined)
      return () => {
        URL.revokeObjectURL(url)
      }
    },
  )

  const resetAvatarEditor = () => {
    setAvatarFile(null)
    setAvatarPreview(null)
    setCrop(undefined)
  }

  const handleAvatarDialogChange = (nextOpen: boolean) => {
    setAvatarDialogOpen(nextOpen)
    if (!nextOpen) resetAvatarEditor()
  }

  const handleUsernameSave = async () => {
    const value = usernameInput().trim()
    if (!value) {
      toast.error('用户名不能为空')
      return
    }

    setUsernamePending(true)
    try {
      const response = await authClient.updateUser({ name: value })
      if (response.error) throw new Error(response.error.message || '昵称更新失败')
      await auth.refreshSession()
      revalidate()
      setUsernameInput('')
      toast.success('昵称已更新')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '昵称更新失败')
    } finally {
      setUsernamePending(false)
    }
  }

  const handleAvatarUpload = async () => {
    const preview = avatarPreview()
    const currentCrop = crop()
    if (!preview || !currentCrop) {
      toast.error('请先选择图片并调整裁剪区域')
      return
    }

    setAvatarPending(true)
    try {
      const file = await cropImage(preview, currentCrop, {
        type: 'image/webp',
        width: 256,
        height: 256,
        shape: 'circle',
      })
      const profile = await putAvatar(file)
      if (profile.avatarUrl) {
        const response = await authClient.updateUser({
          image: `${env.apiBaseUrl}${profile.avatarUrl}`,
        })
        if (response.error) throw new Error(response.error.message || '头像更新失败')
      }
      await auth.refreshSession()
      revalidate()
      toast.success('头像已更新')
      setAvatarDialogOpen(false)
      resetAvatarEditor()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '头像更新失败')
    } finally {
      setAvatarPending(false)
    }
  }

  return (
    <>
      <Dialog open={props.open} onOpenChange={(open) => props.onOpenChange(open)}>
        <DialogContent class="max-w-3xl">
          <DialogHeader>
            <DialogTitle>设置中心</DialogTitle>
            <DialogDescription>管理你的个人资料。</DialogDescription>
          </DialogHeader>

          <div class="mt-4 space-y-6">
            <div class="flex items-center gap-4 rounded-xl border border-border/70 bg-card/70 p-4">
              <button
                type="button"
                class="group relative cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2"
                aria-label="更换头像"
                onClick={() => setAvatarDialogOpen(true)}
              >
                <Avatar class="size-16 ring-1 ring-border/70">
                  <AvatarImage src={user()?.image ?? undefined} alt={user()?.name ?? 'avatar'} />
                  <AvatarFallback>{displayName().slice(0, 1).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span class="pointer-events-none absolute inset-0 rounded-full bg-black/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                <span class="pointer-events-none absolute inset-0 flex items-center justify-center text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <Pencil class="size-4" />
                </span>
              </button>
              <div class="min-w-0 space-y-1">
                <p class="truncate text-sm font-semibold text-foreground">{displayName()}</p>
                <p class="truncate text-xs text-muted-foreground">{email()}</p>
              </div>
            </div>

            <section class="space-y-3 rounded-xl border border-border/70 bg-card/70 p-4">
              <div class="space-y-1">
                <h3 class="text-sm font-semibold">用户名</h3>
                <p class="text-xs text-muted-foreground">用于展示在个人资料中。</p>
              </div>

              <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div class="flex-1 space-y-2">
                  <Input
                    id="username"
                    placeholder={displayName()}
                    value={usernameInput()}
                    onValueChange={(value) => {
                      setUsernameInput(value)
                    }}
                  />
                </div>
                <Button onClick={() => void handleUsernameSave()} disabled={usernamePending()}>
                  {usernamePending() ? '保存中...' : '保存用户名'}
                </Button>
              </div>
            </section>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={avatarDialogOpen()} onOpenChange={handleAvatarDialogChange}>
        <DialogContent class="max-w-2xl">
          <DialogHeader>
            <DialogTitle>更换头像</DialogTitle>
            <DialogDescription>上传后可进行 1:1 裁剪。</DialogDescription>
          </DialogHeader>

          <div class="space-y-4">
            <div class="space-y-2">
              <Label for="avatar-upload" class="text-xs text-muted-foreground">
                选择图片
              </Label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                class="block h-9 w-full cursor-pointer rounded-md border border-input bg-transparent px-2.5 py-1 text-sm text-foreground file:mr-2 file:inline-flex file:h-7 file:cursor-pointer file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0] ?? null
                  setAvatarFile(file)
                }}
              />
            </div>

            <Show
              when={avatarPreview()}
              fallback={
                <div class="rounded-lg border border-dashed border-border/70 bg-muted/40 px-4 py-6 text-center text-xs text-muted-foreground">
                  请选择要上传的图片
                </div>
              }
            >
              {(preview) => (
                <div class="grid gap-3 rounded-lg border border-border/60 bg-background p-3">
                  <ImageCropper
                    aria-label="头像裁剪"
                    src={preview()}
                    mode="frame"
                    aspectRatio={1}
                    shape="circle"
                    maxZoom={4}
                    crop={crop()}
                    onCropChange={(nextCrop) => {
                      setCrop(nextCrop)
                    }}
                    class="flex w-full flex-col gap-2"
                  >
                    <ImageCropperViewport class="h-60 w-full overflow-hidden rounded-md bg-muted">
                      <ImageCropperImage alt="头像预览" />
                      <ImageCropperSelection />
                    </ImageCropperViewport>
                    <ImageCropperZoom class="w-full" aria-label="缩放" />
                  </ImageCropper>
                  <div class="flex flex-wrap items-center gap-3">
                    <Button
                      onClick={() => void handleAvatarUpload()}
                      disabled={!avatarFile() || avatarPending()}
                    >
                      {avatarPending() ? '上传中...' : '上传头像'}
                    </Button>
                  </div>
                </div>
              )}
            </Show>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
