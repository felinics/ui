import type { ComponentSpec } from '../lib/spec'
import { h } from 'vue'
import { BarList, barListSortKeys, dataToneKeys } from '#/components/bar-list'

export const barListSpec: ComponentSpec = {
  id: 'bar-list',
  name: 'BarList',
  description:
    'Proportional horizontal comparison bars without a full-width background track, sharing one common readout column so bar lengths stay true to scale.',
  descriptionZh:
    '无全宽灰底轨道的横向比例对比条:共享统一的右侧数值列宽度,保证所有条形长度严格按同一比例尺绘制。',
  controls: [
    { kind: 'string', key: 'title', label: 'Title', default: 'Throughput by tier' },
    { kind: 'enum', key: 'sort', label: 'Sort', options: barListSortKeys, default: 'desc', display: 'segmented' },
    { kind: 'enum', key: 'tone', label: 'Tone', options: dataToneKeys, default: 'blue' },
    { kind: 'boolean', key: 'grouped', label: 'Multi-series', default: false },
  ],
  examples: [
    {
      name: 'Multi-series multipliers',
      nameZh: '多序列倍率对比',
      note: 'Series dots identify each bar within a group; decimals align automatically.',
      noteZh: '顶部圆点图例区分组内多条序列,小数位自动补齐对齐。',
      state: { title: 'Bandwidth vs. price multiplier', sort: 'none', grouped: true },
    },
  ],
  render: state =>
    state.grouped
      ? h(BarList, {
          class: 'w-full max-w-96',
          title: String(state.title),
          unit: '×',
          sort: state.sort as never,
          series: [
            { name: 'Bandwidth', tone: 'blue' },
            { name: 'Hourly cost', tone: 'amber' },
          ],
          items: [
            { label: 'Baseline', values: [1, 1] },
            { label: 'Mid-range', values: [2.31, 1.28] },
            { label: 'Flagship', values: [5.56, 2.33] },
          ],
        })
      : h(BarList, {
          class: 'w-full max-w-96',
          title: String(state.title),
          unit: 'req/s',
          sort: state.sort as never,
          items: [
            { label: 'Edge cache', value: 1420, tone: state.tone as never },
            { label: 'Regional API', value: 860, tone: state.tone as never },
            { label: 'Cold origin', value: 95, tone: state.tone as never },
          ],
        }),
  usage: `Use BarList to compare ranked or grouped quantities across items. Unlike Progress, bars have no full-width gray track behind them so visual weight reflects magnitude rather than completion.

- Reserve Progress for a single 0–100 completion or quota gauge.
- Set unit (such as "×", "%", "ms", "GB") when all items share one unit.`,
  usageZh: `用 BarList 横向对比多条目的排行或分组数值。不同于 Progress,条形背后不铺满灰底轨道,使视觉长度直接表达量级而非完成度。

- 单一 0–100 完成度或配额进度请用 Progress。
- 各条目共用同一单位时传入 unit(如 "×"、"%"、"ms"、"GB")。`,
}
