import type { ComponentSpec } from '../lib/spec'
import { h } from 'vue'
import { StatusList, statusListStateKeys } from '#/components/status-list'

export const statusListSpec: ComponentSpec = {
  id: 'status-list',
  name: 'StatusList',
  description:
    'Compact check or compatibility rows with rationed signal icons, accessible status labels, optional secondary metadata, and tabular right-aligned results.',
  descriptionZh:
    '带语义状态图标、无障碍状态读音、可选辅助说明与右侧等宽结果的紧凑检查列表。',
  controls: [
    { kind: 'string', key: 'title', label: 'Title', default: 'Node compatibility' },
    { kind: 'boolean', key: 'divided', label: 'Divided', default: true },
    { kind: 'enum', key: 'firstStatus', label: 'First row status', options: statusListStateKeys, default: 'error' },
  ],
  render: state =>
    h(StatusList, {
      class: 'w-full max-w-96',
      title: String(state.title),
      divided: Boolean(state.divided),
      items: [
        { label: '24 GiB single card', sub: 'Entry workstation', meta: '$0.80/h', status: state.firstStatus as never, value: state.firstStatus === 'error' ? 'Insufficient' : 'Checked' },
        { label: '48 GiB single card', sub: 'Production baseline', meta: '$1.95/h', status: 'ok', value: 'Fits cleanly' },
        { label: '80 GiB high-bandwidth', meta: '$2.50/h', status: 'info', value: 'Headroom available' },
      ],
    }),
  usage: `Use StatusList for read-only pass/warn/error checks, preflight diagnostics, or compact key-value summaries.

- Do not use StatusList for interactive settings rows with switches or inputs — use SettingsRow inside SettingsSection or SettingsList instead.`,
  usageZh: `用 StatusList 展示只读的通过/告警/失败检查项、前置诊断或紧凑键值摘要。

- 右侧带开关、下拉或按钮的可交互设置行请使用 SettingsSection / SettingsList 配合 SettingsRow,不要混用。`,
}
