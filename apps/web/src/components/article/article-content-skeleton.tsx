import { For } from 'solid-js'

import { Skeleton } from '@/components/ui/skeleton.tsx'

const blocks = [
  { heading: 'w-1/2', lines: ['w-full', 'w-11/12', 'w-5/6', 'w-4/5'] },
  { heading: null, lines: ['w-full', 'w-10/12', 'w-4/5', 'w-2/3'] },
  { heading: 'w-2/5', lines: ['w-full', 'w-11/12', 'w-5/6'] },
]

export function ArticleContentSkeleton() {
  return (
    <section class="mx-auto mt-10 max-w-3xl">
      <div class="space-y-10">
        <For each={blocks}>
          {(block) => (
            <div class="space-y-3">
              {block.heading ? <Skeleton class={`h-5 ${block.heading} rounded-none`} /> : null}
              <For each={block.lines}>
                {(width) => <Skeleton class={`h-4 ${width} rounded-none`} />}
              </For>
            </div>
          )}
        </For>
      </div>
    </section>
  )
}
