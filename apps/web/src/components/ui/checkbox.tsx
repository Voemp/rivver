import {
  Checkbox as UiCheckbox,
  CheckboxIndicator as UiCheckboxIndicator,
} from '@ui-sdk/solid/checkbox'
import { Check } from '@lucide/solid'

import { cn } from '@/lib/utils'

type CheckboxProps = Omit<Parameters<typeof UiCheckbox>[0], 'class'> & { class?: string }

export function Checkbox(props: CheckboxProps) {
  return (
    <UiCheckbox
      {...props}
      class={cn(
        'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-background data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground',
        props.class,
      )}
    >
      <UiCheckboxIndicator class="flex items-center justify-center">
        <Check class="size-3" />
      </UiCheckboxIndicator>
    </UiCheckbox>
  )
}
