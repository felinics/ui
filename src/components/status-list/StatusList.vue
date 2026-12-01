<script lang="ts">
export const statusListStateKeys = ['neutral', 'ok', 'warn', 'error', 'info'] as const
export type StatusListState = (typeof statusListStateKeys)[number]
</script>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { CircleCheckBig, CircleX, Info, TriangleAlert } from 'lucide-vue-next'
import { computed } from 'vue'
import { cn } from '#/lib/utils'

export interface StatusListItem {
  label: string
  value?: string | number
  sub?: string
  meta?: string
  status?: StatusListState
}

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  items?: StatusListItem[]
  divided?: boolean
  footnote?: string
  class?: HTMLAttributes['class']
}>(), {
  items: () => [],
  divided: true,
})

function statusVisual(status?: string) {
  switch (status) {
    case 'ok': return { icon: CircleCheckBig, color: 'var(--accent-green)', srLabel: 'OK' }
    case 'warn': return { icon: TriangleAlert, color: 'var(--accent-orange)', srLabel: 'Warning' }
    case 'error': return { icon: CircleX, color: 'var(--accent-red)', srLabel: 'Error' }
    case 'info': return { icon: Info, color: 'var(--accent-blue)', srLabel: 'Info' }
    default: return { icon: null, color: 'var(--foreground)', srLabel: '' }
  }
}

const rows = computed(() =>
  (Array.isArray(props.items) ? props.items : [])
    .filter(item => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const status = typeof item.status === 'string' ? item.status : undefined
      return {
        label: String(item.label ?? ''),
        value: item.value == null ? '—' : String(item.value),
        sub: item.sub != null && String(item.sub).length > 0 ? String(item.sub) : undefined,
        meta: item.meta != null && String(item.meta).length > 0 ? String(item.meta) : undefined,
        status: status ?? 'neutral',
        visual: statusVisual(status),
      }
    }),
)
</script>

<template>
  <div
    v-if="rows.length > 0"
    data-slot="status-list"
    :class="cn('w-full space-y-2.5', props.class)"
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

    <div :class="divided ? 'divide-y divide-border-soft' : 'space-y-1.5'">
      <div
        v-for="(row, idx) in rows"
        :key="`${row.label}-${idx}`"
        data-slot="status-list-row"
        :data-status="row.status"
        class="flex items-center justify-between gap-4"
        :class="divided ? 'py-2 first:pt-0 last:pb-0' : 'py-0.5'"
      >
        <div class="flex min-w-0 items-start gap-2.5">
          <component
            :is="row.visual.icon"
            v-if="row.visual.icon"
            aria-hidden="true"
            class="mt-0.5 size-4 shrink-0"
            :style="{ color: row.visual.color }"
          />
          <div class="min-w-0">
            <div class="text-control font-medium leading-snug text-foreground">
              <span
                v-if="row.visual.srLabel"
                class="sr-only"
              >{{ row.visual.srLabel }}: </span>{{ row.label }}
            </div>
            <div
              v-if="row.sub"
              class="text-caption text-muted-foreground"
            >
              {{ row.sub }}
            </div>
          </div>
        </div>

        <div class="flex shrink-0 items-baseline gap-2.5 tabular-nums">
          <span
            v-if="row.meta"
            class="text-caption text-muted-foreground"
          >
            {{ row.meta }}
          </span>
          <span
            class="text-control font-medium"
            :style="{ color: row.visual.color }"
          >
            {{ row.value }}
          </span>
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
