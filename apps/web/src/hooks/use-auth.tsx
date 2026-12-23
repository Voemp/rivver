import type { JSX } from '@solidjs/web'

import { revalidate } from '@solidjs/router'
import { createContext, createSignal, onSettled, Show, useContext, type Accessor } from 'solid-js'

import { authClient } from '@/api/auth-client'

type AuthDialogMode = 'sign-in' | 'sign-up'

type AuthUser = {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  username?: string | null
  createdAt: Date
  updatedAt: Date
}

export type AuthSession = { user: AuthUser }

export type AuthContextValue = {
  session: Accessor<AuthSession | null>
  isAuthed: Accessor<boolean>
  isPending: Accessor<boolean>
  authDialogOpen: Accessor<boolean>
  authDialogMode: Accessor<AuthDialogMode>
  openAuthDialog: (mode?: AuthDialogMode) => void
  closeAuthDialog: () => void
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
  ensureAuthed: () => boolean
}

const AuthContext = createContext<AuthContextValue>()

export function AuthProvider(props: { children: JSX.Element }) {
  const [session, setSession] = createSignal<AuthSession | null>(null)
  const [isPending, setIsPending] = createSignal(true)
  const [ready, setReady] = createSignal(false)
  const [authDialogOpen, setAuthDialogOpen] = createSignal(false)
  const [authDialogMode, setAuthDialogMode] = createSignal<AuthDialogMode>('sign-in')

  const loadSession = async () => {
    try {
      const response = await authClient.getSession()
      const data = response.data
      setSession(data?.user ? { user: data.user as AuthUser } : null)
    } catch {
      setSession(null)
    } finally {
      setIsPending(false)
    }
  }

  onSettled(() => {
    void loadSession().finally(() => setReady(true))
  })

  const value: AuthContextValue = {
    session,
    isAuthed: () => session() !== null,
    isPending,
    authDialogOpen,
    authDialogMode,
    openAuthDialog: (mode = 'sign-in') => {
      setAuthDialogMode(mode)
      setAuthDialogOpen(true)
    },
    closeAuthDialog: () => setAuthDialogOpen(false),
    signOut: async () => {
      const response = await authClient.signOut()
      if (response.error) {
        throw new Error(response.error.message || '退出登录失败')
      }
      setSession(null)
      revalidate()
    },
    refreshSession: async () => {
      setIsPending(true)
      await loadSession()
    },
    ensureAuthed: () => {
      if (session()) return true
      setAuthDialogMode('sign-in')
      setAuthDialogOpen(true)
      return false
    },
  }

  return (
    <Show when={ready()}>
      <AuthContext value={value}>{props.children}</AuthContext>
    </Show>
  )
}

export const useAuth = () => useContext(AuthContext)
