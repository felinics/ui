<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed, ref } from 'vue'
import {
  type DataTone,
  formatDataValue,
  resolveDataTone,
  toOptionalPositiveNumber,
  toSafeFiniteNumber,
} from '#/lib/data-tone'
import { cn } from '#/lib/utils'

export interface SegmentedBarItem {
  label: string
  value: number
  valueLabel?: string
  tone?: DataTone
}

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  items?: SegmentedBarItem[]
  total?: number | string
  unit?: string
  showPercent?: boolean
  footnote?: string
  class?: HTMLAttributes['class']
}>(), {
  items: () => [],
  showPercent: true,
})

const SEGMENT_DEFAULTS: readonly DataTone[] = ['blue', 'emerald', 'neutral', 'amber', 'violet', 'teal']
const hoveredIdx = ref<number | null>(null)

const unitStr = computed(() => (props.unit != null ? String(props.unit) : undefined))

const parsed = computed(() =>
  (Array.isArray(props.items) ? props.items : [])
    .filter(item => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const value = Math.max(0, toSafeFiniteNumber(item.value, 0))
      return {
        idx,
        label: String(item.label ?? ''),
        value,
        readout: item.valueLabel != null ? String(item.valueLabel) : formatDataValue(value, unitStr.value),
        palette: resolveDataTone(item.tone, SEGMENT_DEFAULTS[idx % SEGMENT_DEFAULTS.length]),
      }
    }),
)

const denom = computed(() => {
  const sum = parsed.value.reduce((acc, item) => acc + item.value, 0)
  return Math.max(sum, toOptionalPositiveNumber(props.total) ?? 0)
})

const positiveSegments = computed(() =>
  denom.value > 0 ? parsed.value.filter(item => item.value > 0) : [],
)

const displayPercent = computed(() => props.showPercent !== false && unitStr.value?.trim() !== '%')

const activeHover = computed(() =>
  hoveredIdx.value !== null && denom.value > 0 && (parsed.value[hoveredIdx.value]?.value ?? 0) > 0
    ? hoveredIdx.value
    : null,
)
</script>

<template>
  <div
    v-if="parsed.length > 0"
    data-slot="segmented-bar"
    :class="cn('w-full space-y-3', props.class)"
  >
    <div
      v-if="title || subtitle"
      class="space-y-0.5"
    >
      <h4
        v-if="title"
        class="text-control font-semibold leading-snug text-foreground"
      >
        {{ title }}
      </h4>
      <p
        v-if="subtitle"
        class="text-body text-muted-foreground"
      >
        {{ subtitle }}
      </p>
    </div>

    <div
      data-slot="segmented-bar-strip"
      class="flex h-3.5 w-full gap-0.5 overflow-hidden rounded-sm bg-muted"
    >
      <div
        v-for="item in positiveSegments"
        :key="item.idx"
        data-slot="segmented-bar-segment"
        :data-dimmed="activeHover !== null && activeHover !== item.idx ? '' : undefined"
        :title="`${item.label}: ${item.readout}`"
        class="h-full min-w-1"
        :style="{
          width: `${Math.min(100, (item.value / denom) * 100)}%`,
          backgroundColor: item.palette.solid,
        }"
        @mouseenter="hoveredIdx = item.idx"
        @mouseleave="hoveredIdx = null"
      />
    </div>

    <div class="space-y-2">
      <div
        v-for="item in parsed"
        :key="item.idx"
        data-slot="segmented-bar-row"
        :data-dimmed="activeHover !== null && activeHover !== item.idx ? '' : undefined"
        class="flex items-center justify-between gap-3 text-body"
        @mouseenter="hoveredIdx = item.value > 0 ? item.idx : null"
        @mouseleave="hoveredIdx = null"
      >
        <div class="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            class="size-2 shrink-0 rounded-full"
            :style="{ backgroundColor: item.palette.solid }"
          />
          <span class="truncate text-foreground">{{ item.label }}</span>
        </div>
        <div class="flex shrink-0 items-baseline gap-2.5 tabular-nums">
          <span
            v-if="displayPercent"
            class="text-caption text-muted-foreground"
          >
            {{ denom > 0 ? Math.round((item.value / denom) * 100) : 0 }}%
          </span>
          <span class="font-medium text-foreground">{{ item.readout }}</span>
        </div>
      </div>
    </div>

    <p
      v-if="footnote"
      class="text-caption text-muted-foreground"
    >
      {{ footnote }}
    </p>
  </div>
</template>
