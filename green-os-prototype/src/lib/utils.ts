import type { CampusAudit } from '../types'

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

const numberFormatter = new Intl.NumberFormat('en-IN')

export function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatCompact(value: number) {
  if (value >= 100000) return `${formatNumber(value / 100000, 1)} lakh`
  if (value >= 1000) return `${formatNumber(value / 1000, 1)}k`
  return numberFormatter.format(value)
}

export function formatDate(value: string | Date) {
  const date =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : typeof value === 'string'
        ? new Date(value)
        : value
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function monthsSince(value: string) {
  const start = new Date(value)
  if (Number.isNaN(start.getTime())) return 0
  const now = new Date()
  let months =
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  if (now.getDate() < start.getDate()) months -= 1
  return Math.max(0, months)
}

export function ageLabel(plantingDate: string) {
  const months = monthsSince(plantingDate)
  if (months < 12) return `${months} mo`
  const years = Math.floor(months / 12)
  const remainder = months % 12
  return remainder ? `${years}y ${remainder}m` : `${years}y`
}

export function compositeScore(audit: CampusAudit) {
  return (
    audit.survival12 * 0.25 +
    audit.survival36 * 0.25 +
    audit.circularity * 0.2 +
    audit.zeroPlastic * 0.15 +
    audit.handover * 0.15
  )
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export const AUDIT_WEIGHTS = [
  { label: '12-month survival', weight: 25 },
  { label: '36-month survival', weight: 25 },
  { label: 'Wudu & compost circularity', weight: 20 },
  { label: 'Zero-plastic protocol', weight: 15 },
  { label: 'Batch handover completion', weight: 15 },
] as const
