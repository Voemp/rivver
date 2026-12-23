import {
  Slider as UiSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/solid/slider'

import { cn } from '@/lib/utils'

type SliderProps = {
  value: number[]
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onValueChange?: (value: number[]) => void
  'aria-label'?: string
  class?: string
}

export function Slider(props: SliderProps) {
  const value = () => props.value[0] ?? 0

  return (
    <UiSlider
      value={value()}
      min={props.min}
      max={props.max}
      step={props.step}
      disabled={props.disabled}
      onValueChange={(next) => props.onValueChange?.([next])}
      class={cn('min-w-0', props.class)}
    >
      <SliderControl class="relative flex h-5 w-full touch-none items-center select-none data-disabled:opacity-50">
        <SliderTrack class="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted">
          <SliderIndicator class="bg-primary" />
          <SliderThumb
            aria-label={props['aria-label']}
            class="block size-4 shrink-0 cursor-pointer rounded-full border border-primary bg-background shadow-sm ring-ring/50 transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4"
          />
        </SliderTrack>
      </SliderControl>
    </UiSlider>
  )
}
