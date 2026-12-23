import { Toast, ToastDescription, ToastRegion, ToastTitle } from '@ui-sdk/solid/toast'

export { toast } from '@ui-sdk/solid/toast'

export function Toaster() {
  return (
    <ToastRegion side="bottom" align="end">
      {() => (
        <Toast class="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg data-[type=success]:border-green-500/40 data-[type=error]:border-destructive/50">
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <ToastTitle class="text-sm font-medium" />
            <ToastDescription class="text-xs text-muted-foreground" />
          </div>
        </Toast>
      )}
    </ToastRegion>
  )
}
