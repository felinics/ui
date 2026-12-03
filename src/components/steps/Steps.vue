<script lang="ts">
export const stepStatusKeys = ['done', 'current', 'upcoming', 'warn'] as const
export type StepStatus = (typeof stepStatusKeys)[number]
</script>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Check, TriangleAlert } from 'lucide-vue-next'
import { computed } from 'vue'
import { Badge } from '#/components/badge'
import { cn } from '#/lib/utils'

export interface StepItem {
  title: string
  description?: string
  badge?: string
  status?: StepStatus
}

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  items?: StepItem[]
  class?: HTMLAttributes['class']
}>(), {
  items: () => [],
})

const steps = computed(() =>
  (Array.isArray(props.items) ? props.items : [])
    .filter(item => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const status: StepStatus = item.status === 'done' || item.status === 'current' || item.status === 'warn'
        ? item.status
        : 'upcoming'
      const markerStyle = status === 'done'
        ? { backgroundColor: 'var(--accent-green-soft)', color: 'var(--accent-green)', border: '1px solid var(--accent-green-border)' }
        : status === 'current'
          ? { backgroundColor: 'var(--accent-blue-soft)', color: 'var(--accent-blue)', border: '1px solid var(--accent-blue-border)' }
          : status === 'warn'
            ? { backgroundColor: 'var(--accent-orange-soft)', color: 'var(--accent-orange)', border: '1px solid var(--accent-orange-border)' }
            : undefined
      return {
        title: String(item.title ?? ''),
        description: item.description != null && String(item.description).length > 0 ? String(item.description) : undefined,
        badge: item.badge != null && String(item.badge).length > 0 ? String(item.badge) : undefined,
        status,
        markerStyle,
      }
    }),
)
</script>

<template>
  <div
    v-if="steps.length > 0"
    data-slot="steps"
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

    <ol class="m-0 list-none p-0">
      <li
        v-for="(step, idx) in steps"
        :key="`${step.title}-${idx}`"
        data-slot="steps-item"
        :data-status="step.status"
        class="flex gap-3.5"
      >
        <div class="flex flex-col items-center">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums"
            :class="step.status === 'upcoming' ? 'border border-border-soft bg-muted text-muted-foreground' : ''"
            :style="step.markerStyle"
          >
            <Check
              v-if="step.status === 'done'"
              aria-hidden="true"
              class="size-3.5"
            />
            <TriangleAlert
              v-else-if="step.status === 'warn'"
              aria-hidden="true"
              class="size-3.5"
            />
            <template v-else>{{ idx + 1 }}</template>
          </span>
          <span
            v-if="idx < steps.length - 1"
            aria-hidden="true"
            class="my-1 min-h-3 w-px flex-1 bg-border-soft"
          />
        </div>

        <div
          class="min-w-0 flex-1"
          :class="idx === steps.length - 1 ? 'pb-0' : 'pb-4'"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-control font-medium leading-snug text-foreground">{{ step.title }}</span>
            <Badge
              v-if="step.badge"
              variant="secondary"
            >
              {{ step.badge }}
            </Badge>
          </div>
          <p
            v-if="step.description"
            class="mt-1 text-body leading-relaxed text-muted-foreground"
          >
            {{ step.description }}
          </p>
        </div>
      </li>
    </ol>
  </div>
</template>
