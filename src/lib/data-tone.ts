export const dataToneKeys = ['neutral', 'blue', 'emerald', 'teal', 'amber', 'violet', 'rose'] as const
export type DataTone = (typeof dataToneKeys)[number]

export interface DataTonePalette {
  solid: string
  soft: string
  border: string
}

export const DATA_TONE_PALETTE: Record<DataTone, DataTonePalette> = {
  blue: { solid: 'var(--accent-blue)', soft: 'var(--accent-blue-soft)', border: 'var(--accent-blue-border)' },
  emerald: { solid: 'var(--accent-green)', soft: 'var(--accent-green-soft)', border: 'var(--accent-green-border)' },
  teal: { solid: 'var(--accent-teal)', soft: 'var(--accent-teal-soft)', border: 'var(--accent-teal-border)' },
  amber: { solid: 'var(--accent-orange)', soft: 'var(--accent-orange-soft)', border: 'var(--accent-orange-border)' },
  violet: { solid: 'var(--accent-purple)', soft: 'var(--accent-purple-soft)', border: 'var(--accent-purple-border)' },
  rose: { solid: 'var(--accent-red)', soft: 'var(--accent-red-soft)', border: 'var(--accent-red-border)' },
  neutral: { solid: 'var(--muted-foreground)', soft: 'var(--muted)', border: 'var(--border-hairline)' },
}

const PREFIX_CURRENCY_UNITS = new Set(['$', 'US$', 'HK$', 'NT$', '¥', '￥', 'CN¥', 'JP¥', '€', '£', '₩'])
const TIGHT_SUFFIX_UNITS = new Set(['%', '×', '°', '°C', '°F'])

export function isDataTone(value: unknown): value is DataTone {
  return typeof value === 'string' && Object.hasOwn(DATA_TONE_PALETTE, value)
}

export function resolveDataTone(tone: unknown, fallback: DataTone = 'blue'): DataTonePalette {
  return isDataTone(tone) ? DATA_TONE_PALETTE[tone] : DATA_TONE_PALETTE[fallback]
}

export function toSafeFiniteNumber(raw: unknown, fallback = 0): number {
  if (raw === null || raw === undefined || raw === '') return fallback
  const num = typeof raw === 'number' ? raw : Number(raw)
  return Number.isFinite(num) ? (Object.is(num, -0) ? 0 : num) : fallback
}

export function toOptionalPositiveNumber(raw: unknown): number | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined
  const num = typeof raw === 'number' ? raw : Number(raw)
  return Number.isFinite(num) && num > 0 ? num : undefined
}

export function formatDataValue(value: number, unit?: string, minFractionDigits = 0): string {
  const safeVal = Number.isFinite(value) ? (Object.is(value, -0) ? 0 : value) : 0
  const rawUnit: unknown = unit
  const trimmedUnit = typeof rawUnit === 'string'
    ? rawUnit.trim()
    : (typeof rawUnit === 'number' || typeof rawUnit === 'boolean')
        ? String(rawUnit).trim()
        : undefined
  const minDigits = Math.max(0, Math.min(2, Math.trunc(minFractionDigits)))
  const formatted = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: Math.max(2, minDigits),
  }).format(trimmedUnit && PREFIX_CURRENCY_UNITS.has(trimmedUnit) ? Math.abs(safeVal) : safeVal)

  if (!trimmedUnit) return formatted
  if (TIGHT_SUFFIX_UNITS.has(trimmedUnit)) return `${formatted}${trimmedUnit}`
  if (PREFIX_CURRENCY_UNITS.has(trimmedUnit)) return `${safeVal < 0 ? '-' : ''}${trimmedUnit}${formatted}`
  return `${formatted} ${trimmedUnit}`
}
