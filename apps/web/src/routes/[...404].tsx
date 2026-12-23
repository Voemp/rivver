import { defineFileRoute } from '@solidjs/router/fs'

import { NotFoundState } from '@/components/feedback/not-found-state'

export const route = defineFileRoute('/*404')

export default function NotFoundPage() {
  return <NotFoundState />
}
