import type { JSX } from '@solidjs/web'

import { AppFooter } from '@/components/layout/app-footer'
import { AppHeader } from '@/components/layout/app-header'

export function AppShell(props: { children: JSX.Element }) {
  const backgroundStyle = {
    background:
      'radial-gradient(circle_at_top,rgba(15,23,42,0.06),transparent_45%),var(--background)',
  }

  return (
    <div class="flex min-h-dvh flex-col" style={backgroundStyle}>
      <AppHeader />
      <main class="mx-auto w-full max-w-420 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {props.children}
      </main>
      <AppFooter />
    </div>
  )
}
