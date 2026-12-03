import type { ComponentSpec } from '../lib/spec'
import { h } from 'vue'
import { SegmentedBar } from '#/components/segmented-bar'

export const segmentedBarSpec: ComponentSpec = {
  id: 'segmented-bar',
  name: 'SegmentedBar',
  description:
    'Part-to-whole composition strip paired with dot-swatch breakdown rows; hovering a segment or row dims sibling segments via @layer components.',
  descriptionZh:
    '部分占整体的多段构成条与圆点明细行:悬停任一分段或行时联动弱化其余项(交互样式归口于 @layer components)。',
  controls: [
    { kind: 'string', key: 'title', label: 'Title', default: 'Memory footprint' },
    { kind: 'boolean', key: 'showPercent', label: 'Show percent', default: true },
    { kind: 'number', key: 'total', label: 'Total cap (0 = sum)', default: 0, min: 0, max: 64 },
  ],
  examples: [
    {
      name: 'With unallocated headroom',
      nameZh: '带剩余容量上限',
      note: 'Passing total larger than the item sum leaves neutral track space on the right.',
      noteZh: '传入大于各段之和的 total 时,右侧自动留出未占用底槽。',
      state: { title: '48 GiB card allocation', total: 48, showPercent: true },
    },
  ],
  render: state =>
    h(SegmentedBar, {
      class: 'w-full max-w-96',
      title: String(state.title),
      unit: 'GiB',
      showPercent: Boolean(state.showPercent),
      total: Number(state.total) > 0 ? Number(state.total) : undefined,
      items: [
        { label: 'Model weights', value: 18, tone: 'blue' },
        { label: 'KV cache', value: 12, tone: 'teal' },
        { label: 'Runtime overhead', value: 4, tone: 'amber' },
      ],
    }),
  usage: `Use SegmentedBar when 2–6 parts add up to a meaningful whole (memory, storage, cost, or token share).

- Keep segment count ≤ 6 so swatches remain distinguishable at a glance.
- Pass total when comparing used slices against a fixed capacity ceiling.`,
  usageZh: `当 2–6 个部分合成为一个整体(显存、存储、费用或配额构成)时使用 SegmentedBar。

- 分段数控制在 6 段以内,保证色点与比例一眼可辨。
- 需要对照固定容量上限展示剩余空间时传入 total。`,
}
