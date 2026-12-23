import { Errored, Loading } from 'solid-js'

import { ErrorState } from '@/components/feedback/error-state'
import { AppShell } from '@/components/layout/app-shell'
import { Spinner } from '@/components/ui/spinner'
import { Toaster } from '@/components/ui/toast'
import { AuthProvider } from '@/hooks/use-auth'
import { router } from '@/router'

export function App() {
  const Router = router

  return (
    <AuthProvider>
      <Router>
        {(props) => (
          <>
            <AppShell>
              <Errored fallback={(_, reset) => <ErrorState onRetry={reset} />}>
                <Loading
                  fallback={
                    <div class="flex min-h-[40vh] items-center justify-center">
                      <Spinner class="size-6 text-muted-foreground" />
                    </div>
                  }
                >
                  {props.children}
                </Loading>
              </Errored>
            </AppShell>
            <Toaster />
          </>
        )}
      </Router>
    </AuthProvider>
  )
}
