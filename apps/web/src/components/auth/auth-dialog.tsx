import { Eye, EyeOff } from '@lucide/solid'
import { revalidate } from '@solidjs/router'
import { createEffect, createSignal, Show } from 'solid-js'
import { z } from 'zod'

import { authClient } from '@/api/auth-client'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner.tsx'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/use-auth'

const authSchema = z.object({
  name: z.string().min(2, '昵称至少 2 位').optional().or(z.literal('')),
  email: z.email('请输入正确的邮箱'),
  password: z.string().min(6, '密码至少 6 位'),
  rememberMe: z.boolean().optional(),
})

type FieldErrors = {
  name?: string
  email?: string
  password?: string
}

type AuthDialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function AuthDialog(props: AuthDialogProps) {
  const auth = useAuth()
  const [showPassword, setShowPassword] = createSignal(false)
  const [name, setName] = createSignal('')
  const [email, setEmail] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [rememberMe, setRememberMe] = createSignal(false)
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [pending, setPending] = createSignal(false)

  const isSignIn = () => auth.authDialogMode() === 'sign-in'
  const isOpen = () => (props.open !== undefined ? props.open : auth.authDialogOpen())

  const handleOpenChange = (nextOpen: boolean) => {
    if (props.onOpenChange) {
      props.onOpenChange(nextOpen)
    } else if (!nextOpen) {
      auth.closeAuthDialog()
    }
  }

  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) {
        setName('')
        setEmail('')
        setPassword('')
        setRememberMe(false)
        setErrors({})
        setShowPassword(false)
      }
    },
  )

  createEffect(
    () => auth.authDialogMode(),
    () => {
      setErrors({})
    },
  )

  const handleSubmit = async () => {
    const parsed = authSchema.safeParse({
      name: name(),
      email: email(),
      password: password(),
      rememberMe: rememberMe(),
    })

    if (!parsed.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key === 'name' || key === 'email' || key === 'password') {
          nextErrors[key] = issue.message
        }
      }
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setPending(true)
    try {
      const response = isSignIn()
        ? await authClient.signIn.email({
            email: parsed.data.email,
            password: parsed.data.password,
            rememberMe: parsed.data.rememberMe,
          })
        : await authClient.signUp.email({
            email: parsed.data.email,
            password: parsed.data.password,
            name: parsed.data.name ?? '',
          })

      if (response.error) {
        throw new Error(response.error.message || '操作失败')
      }

      await auth.refreshSession()
      revalidate()
      toast.success(isSignIn() ? '欢迎回来' : '账号创建成功')
      handleOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '操作失败')
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={isOpen()} onOpenChange={handleOpenChange}>
      <DialogContent class="overflow-hidden p-0 sm:max-w-100">
        <div class="p-8">
          <DialogHeader class="mb-6">
            <DialogTitle class="text-2xl font-bold tracking-tight">
              {isSignIn() ? '登录 Rivver' : '创建账号'}
            </DialogTitle>
            <DialogDescription class="text-sm">
              {isSignIn() ? '登录后可执行收藏与转发' : '注册后可同步订阅与阅读行为'}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              void handleSubmit()
            }}
          >
            <FieldGroup class="grid gap-4">
              <Show when={!isSignIn()}>
                <Field invalid={!!errors().name} class="grid gap-2">
                  <FieldLabel for="name">用户名</FieldLabel>
                  <Input
                    id="name"
                    placeholder="John"
                    value={name()}
                    onValueChange={(value) => {
                      setName(value)
                    }}
                    aria-invalid={errors().name ? 'true' : undefined}
                  />
                  <Show when={errors().name}>
                    {(message) => <p class="text-xs text-destructive">{message()}</p>}
                  </Show>
                </Field>
              </Show>

              <Field invalid={!!errors().email} class="grid gap-2">
                <FieldLabel for="email">邮箱</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email()}
                  onValueChange={(value) => {
                    setEmail(value)
                  }}
                  aria-invalid={errors().email ? 'true' : undefined}
                />
                <Show when={errors().email}>
                  {(message) => <p class="text-xs text-destructive">{message()}</p>}
                </Show>
              </Field>

              <Field invalid={!!errors().password} class="grid gap-2">
                <FieldLabel for="password">密码</FieldLabel>
                <div class="relative">
                  <Input
                    id="password"
                    type={showPassword() ? 'text' : 'password'}
                    placeholder="password"
                    value={password()}
                    onValueChange={(value) => {
                      setPassword(value)
                    }}
                    aria-invalid={errors().password ? 'true' : undefined}
                    class="pr-10"
                  />
                  <button
                    type="button"
                    class="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="显示/隐藏密码"
                    title="显示/隐藏密码"
                    onClick={() => setShowPassword(!showPassword())}
                  >
                    {showPassword() ? <EyeOff class="size-4" /> : <Eye class="size-4" />}
                  </button>
                </div>
                <Show when={errors().password}>
                  {(message) => <p class="text-xs text-destructive">{message()}</p>}
                </Show>
              </Field>

              <Show when={isSignIn()}>
                <div class="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    checked={rememberMe()}
                    onCheckedChange={(checked) => {
                      setRememberMe(checked === true)
                    }}
                  />
                  <span
                    class="cursor-pointer text-sm leading-none font-medium select-none"
                    onClick={() => setRememberMe(!rememberMe())}
                  >
                    记住我
                  </span>
                </div>
              </Show>

              <Button type="submit" class="h-11 w-full text-base font-medium" disabled={pending()}>
                {pending() ? <Spinner /> : null}
                {isSignIn() ? (pending() ? '登录中' : '登录') : pending() ? '注册中' : '注册'}
              </Button>
            </FieldGroup>
          </form>

          <div class="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
            {isSignIn() ? '还没有账号? ' : '已有账号? '}
            <button
              type="button"
              class="cursor-pointer pl-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
              onClick={() => auth.openAuthDialog(isSignIn() ? 'sign-up' : 'sign-in')}
            >
              {isSignIn() ? '立即注册' : '点击登录'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
