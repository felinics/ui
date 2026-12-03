<script lang="ts">
export const barListSortKeys = ['none', 'desc', 'asc'] as const
export type BarListSort = (typeof barListSortKeys)[number]
</script>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'
import {
  type DataTone,
  formatDataValue,
  resolveDataTone,
  toOptionalPositiveNumber,
  toSafeFiniteNumber,
} from '#/lib/data-tone'
import { cn } from '#/lib/utils'

export interface BarListItem {
  label: string
  value?: number
  valueLabel?: string
  values?: number[]
  valueLabels?: string[]
  sub?: string
  tone?: DataTone
}

export interface BarListSeries {
  name: string
  tone?: DataTone
}

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  items?: BarListItem[]
  series?: BarListSeries[]
  max?: number
  unit?: string
  sort?: BarListSort
  footnote?: string
  class?: HTMLAttributes['class']
}>(), {
  items: () => [],
  series: () => [],
  sort: 'none',
})

const SERIES_DEFAULTS: readonly DataTone[] = ['blue', 'neutral', 'teal', 'amber', 'violet']

const seriesMeta = computed(() =>
  (Array.isArray(props.series) ? props.series : [])
    .filter(s => Boolean(s && typeof s === 'object' && s.name != null))
    .map((s, idx) => ({
      name: String(s.name),
      palette: resolveDataTone(s.tone, SERIES_DEFAULTS[idx % SERIES_DEFAULTS.length]),
    })),
)

const rows = computed(() => {
  const raw = (Array.isArray(props.items) ? props.items : []).filter(item => Boolean(item && typeof item === 'object'))
  const mapped = raw.map((item) => {
    const isMulti = Array.isArray(item.values) && item.values.length > 0
    const values = isMulti
      ? item.values!.map(v => toSafeFiniteNumber(v, 0))
      : [toSafeFiniteNumber(item.value, 0)]
    const valueLabels = Array.isArray(item.valueLabels)
      ? item.valueLabels.map(v => (v == null ? undefined : String(v)))
      : []
    return {
      label: String(item.label ?? ''),
      sub: item.sub != null && String(item.sub).length > 0 ? String(item.sub) : undefined,
      tone: item.tone,
      isMulti,
      values,
      singleValueLabel: item.valueLabel != null ? String(item.valueLabel) : undefined,
      valueLabels,
      primaryValue: values[0] ?? 0,
    }
  })

  if (props.sort === 'desc') mapped.sort((a, b) => b.primaryValue - a.primaryValue)
  else if (props.sort === 'asc') mapped.sort((a, b) => a.primaryValue - b.primaryValue)
  return mapped
})

const resolvedMax = computed(() => {
  let maxVal = toOptionalPositiveNumber(props.max) ?? 0
  for (const row of rows.value) {
    for (const v of row.values) {
      if (v > maxVal) maxVal = v
    }
  }
  return maxVal > 0 ? maxVal : 1
})

const inferredMinDecimals = computed(() => {
  let decimals = 0
  for (const row of rows.value) {
    for (const v of row.values) {
      if (!Number.isFinite(v) || Number.isInteger(v)) continue
      const rem = Math.round(Math.abs(v) * 100) % 100
      if (rem % 10 !== 0) return 2
      if (rem !== 0) decimals = 1
    }
  }
  return decimals
})

function barColor(rowTone: DataTone | undefined, isMulti: boolean, sIdx: number): string {
  if (isMulti) {
    return seriesMeta.value[sIdx]?.palette.solid
      ?? resolveDataTone(rowTone, SERIES_DEFAULTS[sIdx % SERIES_DEFAULTS.length]).solid
  }
  return resolveDataTone(rowTone, 'blue').solid
}

function barReadout(row: (typeof rows.value)[number], val: number, sIdx: number): string {
  const custom = row.isMulti ? row.valueLabels[sIdx] : row.singleValueLabel
  return custom ?? formatDataValue(val, props.unit != null ? String(props.unit) : undefined, inferredMinDecimals.value)
}
</script>

<template>
  <div
    v-if="rows.length > 0"
    data-slot="bar-list"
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
      v-if="seriesMeta.length > 0"
      data-slot="bar-list-legend"
      class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-muted-foreground"
    >
      <span
        v-for="(s, idx) in seriesMeta"
        :key="`${s.name}-${idx}`"
        class="inline-flex items-center gap-1.5"
      >
        <span
          aria-hidden="true"
          class="size-2 shrink-0 rounded-full"
          :style="{ backgroundColor: s.palette.solid }"
        />
        <span>{{ s.name }}</span>
      </span>
    </div>

    <!-- Shared 2-column grid reserves one common readout column (`max-content`)
         across every row and series so all bars share an identical plotting width. -->
    <div class="grid grid-cols-[minmax(0,1fr)_max-content] items-center gap-x-4">
      <template
        v-for="(row, rowIdx) in rows"
        :key="`${row.label}-${rowIdx}`"
      >
        <div
          class="col-span-2 flex flex-wrap items-baseline justify-between gap-2"
          :class="rowIdx > 0 ? 'mt-3' : ''"
        >
          <span class="text-control font-medium leading-snug text-foreground">{{ row.label }}</span>
          <span
            v-if="row.sub"
            class="text-caption text-muted-foreground"
          >{{ row.sub }}</span>
        </div>

        <template
          v-for="(val, sIdx) in row.values"
          :key="`${rowIdx}-${sIdx}`"
        >
          <div class="mt-1.5 flex min-w-0 items-center">
            <div
              data-slot="bar-list-bar"
              :title="row.isMulti && seriesMeta[sIdx] ? `${seriesMeta[sIdx]!.name}: ${barReadout(row, val, sIdx)}` : barReadout(row, val, sIdx)"
              class="h-3.5 rounded-sm transition-[width] duration-200"
              :class="val > 0 ? 'min-w-1.5' : 'w-0.5 opacity-40'"
              :style="{
                ...(val > 0 ? { width: `${Math.min(100, (Math.max(0, val) / resolvedMax) * 100)}%` } : {}),
                backgroundColor: barColor(row.tone, row.isMulti, sIdx),
              }"
            />
          </div>
          <span class="mt-1.5 text-right text-body font-medium tabular-nums text-foreground">
            {{ barReadout(row, val, sIdx) }}
          </span>
        </template>
      </template>
    </div>

    <p
      v-if="footnote"
      class="text-caption text-muted-foreground"
    >
      {{ footnote }}
    </p>
  </div>
</template>
