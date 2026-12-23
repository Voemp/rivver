import type { JSX } from '@solidjs/web'
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent as UiDialogContent,
  DialogDescription as UiDialogDescription,
  DialogTitle as UiDialogTitle,
  DialogTrigger,
} from '@ui-sdk/solid/dialog'
import { X } from '@lucide/solid'
import { omit } from 'solid-js'

import { cn } from '@/lib/utils'

type UiDialogContentProps = Parameters<typeof UiDialogContent>[0]
type DialogContentProps = Omit<UiDialogContentProps, 'class' | 'children'> & {
  class?: string
  showCloseButton?: boolean
  children?: JSX.Element
}

export function DialogContent(props: DialogContentProps) {
  const rest = omit(props, 'class', 'showCloseButton', 'children')

  return (
    <>
      <DialogBackdrop class="fixed inset-0 z-50 bg-black/40" />
      <UiDialogContent
        {...rest}
        class={cn(
          'fixed inset-auto top-1/2 left-1/2 z-50 m-0 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-2xl border bg-popover p-6 text-sm text-popover-foreground shadow-lg outline-none sm:max-w-lg',
          props.class,
        )}
      >
        {props.children}
        {props.showCloseButton !== false ? (
          <DialogClose
            class="absolute top-4 right-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="关闭"
          >
            <X class="size-4" />
          </DialogClose>
        ) : null}
      </UiDialogContent>
    </>
  )
}

type DivProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string }

export function DialogHeader(props: DivProps) {
  return <div {...props} class={cn('flex flex-col gap-2', props.class)} />
}

export function DialogFooter(props: DivProps) {
  return (
    <div
      {...props}
      class={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', props.class)}
    />
  )
}

type UiTitleProps = Parameters<typeof UiDialogTitle>[0]
export function DialogTitle(props: Omit<UiTitleProps, 'class'> & { class?: string }) {
  return (
    <UiDialogTitle
      {...props}
      class={cn('font-heading leading-none font-medium', props.class)}
    />
  )
}

type UiDescriptionProps = Parameters<typeof UiDialogDescription>[0]
export function DialogDescription(
  props: Omit<UiDescriptionProps, 'class'> & { class?: string },
) {
  return (
    <UiDialogDescription
      {...props}
      class={cn('text-sm text-muted-foreground', props.class)}
    />
  )
}

export { Dialog, DialogClose, DialogTrigger }
