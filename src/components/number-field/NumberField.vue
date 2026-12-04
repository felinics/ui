<script setup lang="ts">
import type { NumberFieldRootEmits, NumberFieldRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { Minus, Plus } from 'lucide-vue-next'
import {
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  useForwardPropsEmits,
} from 'reka-ui'
import { computed } from 'vue'
import { Button } from '#/components/button'
import { cn } from '#/lib/utils'

// Numeric input with stepper controls. Self-contained: − | input | + inside the
// shared field edge ([data-slot="number-field"] in style.css). The ± buttons are
// the design system's ghost Button (via reka as-child), so their hover fill and
// press live in one place and the glyph never moves on press.
const props = withDefaults(defineProps<NumberFieldRootProps & {
  class?: HTMLAttributes['class']
  placeholder?: string
  /** Unit displayed beside the value, inside the stepper. */
  suffix?: string
  size?: 'sm' | 'default' | 'lg'
}>(), {
  size: 'default',
})
const emits = defineEmits<NumberFieldRootEmits>()

const delegated = reactiveOmit(props, 'class', 'placeholder', 'suffix', 'size')
const forwarded = useForwardPropsEmits(delegated, emits)

const sizeClass = computed(() => ({
  sm: 'h-8 text-body',
  default: 'h-10 text-control md:h-9 md:text-label',
  lg: 'h-10 text-control',
}[props.size]))

// Stepper box scales with field height; glyph stays a calm 14px. Radius is the
// shared in-field small-control radius — the same 5px (calc(--radius)-5px) the
// InputGroup clear/reveal buttons use — NOT a per-component concentric value:
// a free-floating ~28px hover chip reads too sharp at the geometric 4px, and
// keeping one value means every in-field control corner matches.
const stepClass = computed(() => cn(
  'p-0 rounded-[calc(var(--radius)-5px)] text-muted-foreground hover:text-foreground [&_svg]:size-3.5',
  { sm: 'size-6', default: 'size-8 md:size-7', lg: 'size-8' }[props.size],
))
</script>

<template>
  <NumberFieldRoot
    v-bind="forwarded"
    data-slot="number-field"
    :data-size="props.size"
    :class="cn(
      'relative inline-flex w-full items-center rounded-lg tracking-[0.01em] data-[disabled]:opacity-40 md:rounded-md',
      sizeClass,
      props.class,
    )"
  >
    <NumberFieldDecrement as-child>
      <Button
        type="button"
        variant="ghost"
        tabindex="-1"
        :class="cn('ml-1', stepClass)"
      >
        <Minus />
      </Button>
    </NumberFieldDecrement>
    <div class="flex min-w-0 flex-1 items-center justify-center gap-1">
      <NumberFieldInput
        data-slot="number-field-input"
        :placeholder="placeholder"
        class="min-w-0 bg-transparent px-1 tabular-nums text-foreground outline-none disabled:pointer-events-none"
        :class="suffix ? 'field-sizing-content w-auto max-w-full text-right' : 'w-full text-center'"
      />
      <span
        v-if="suffix"
        data-slot="number-field-suffix"
        class="shrink-0 text-muted-foreground"
        aria-hidden="true"
      >
        {{ suffix }}
      </span>
    </div>
    <NumberFieldIncrement as-child>
      <Button
        type="button"
        variant="ghost"
        tabindex="-1"
        :class="cn('mr-1', stepClass)"
      >
        <Plus />
      </Button>
    </NumberFieldIncrement>
  </NumberFieldRoot>
</template>
