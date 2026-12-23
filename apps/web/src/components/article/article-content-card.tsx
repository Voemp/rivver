import { createMemo } from 'solid-js'

import { renderMarkdown } from '@/lib/markdown'
import { cn } from '@/lib/utils'

type ArticleContentCardProps = {
  content: string
  class?: string
  contentClass?: string
}

export function ArticleContentCard(props: ArticleContentCardProps) {
  const html = createMemo(() => renderMarkdown(props.content))

  return (
    <section class={cn('mx-auto mt-10 max-w-3xl', props.class)}>
      <div class={cn('typeset', props.contentClass)} innerHTML={html()} />
    </section>
  )
}
