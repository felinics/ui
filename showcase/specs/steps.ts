import type { ComponentSpec } from '../lib/spec'
import { h } from 'vue'
import { Steps, stepStatusKeys } from '#/components/steps'

export const stepsSpec: ComponentSpec = {
  id: 'steps',
  name: 'Steps',
  description:
    'Vertical numbered and status step rail for linear rollouts, migrations, and operating procedures.',
  descriptionZh:
    '用于线性发布流程、数据迁移与操作指引的纵向编号状态步骤流。',
  controls: [
    { kind: 'string', key: 'title', label: 'Title', default: 'Rollout sequence' },
    { kind: 'enum', key: 'middleStatus', label: 'Step 2 status', options: stepStatusKeys, default: 'current', display: 'segmented' },
  ],
  render: state =>
    h(Steps, {
      class: 'w-full max-w-96',
      title: String(state.title),
      items: [
        { title: 'Dual-write shadow traffic', badge: '10 min', status: 'done', description: 'Mirror writes while keeping reads on the primary table.' },
        { title: 'Verify partition checksums', badge: '25 min', status: state.middleStatus as never, description: 'Confirm zero row drift across historical shards.' },
        { title: 'Switch read traffic', badge: '5 min', status: 'upcoming', description: 'Retain previous table read-only for 24h rollback.' },
      ],
    }),
  usage: `Use Steps to communicate ordered stages and their current state. Keep descriptions to one concise sentence per step.`,
  usageZh: `用 Steps 呈现有先后顺序的阶段及其当前状态。每步说明保持在一句简短正文以内。`,
}
