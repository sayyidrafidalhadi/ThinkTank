import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { EcoZone, HealthStatus } from '../types'
import { cn } from '../lib/utils'

export type Tone = 'emerald' | 'amber' | 'lime' | 'rose' | 'sky' | 'slate'

const toneStyles: Record<Tone, string> = {
  emerald: 'border-brand/30 bg-brand/10 text-brand-200',
  amber: 'border-heritage/30 bg-heritage/10 text-heritage-light',
  lime: 'border-lime-400/30 bg-lime-400/10 text-lime-200',
  rose: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  sky: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  slate: 'border-white/10 bg-white/[0.04] text-slate-300',
}

const barStyles: Record<Tone, string> = {
  emerald: 'bg-gradient-to-r from-brand-600 to-brand-300',
  amber: 'bg-gradient-to-r from-heritage-deep to-heritage-light',
  lime: 'bg-gradient-to-r from-lime-600 to-lime-300',
  rose: 'bg-gradient-to-r from-rose-600 to-rose-300',
  sky: 'bg-gradient-to-r from-sky-600 to-sky-300',
  slate: 'bg-gradient-to-r from-slate-600 to-slate-400',
}

export function Badge({
  children,
  tone = 'slate',
  className,
  dot = false,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
  dot?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]',
        toneStyles[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

export function Progress({
  value,
  tone = 'emerald',
  className,
  label,
}: {
  value: number
  tone?: Tone
  className?: string
  label?: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]', className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-out', barStyles[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

export const zoneTone: Record<EcoZone, Tone> = {
  'Phytolore Medicinal': 'emerald',
  'Tayyib Fruit Orchard': 'amber',
  'Micro-Miyawaki Patch': 'lime',
  'Native Canopy Buffer': 'sky',
}

export function ZoneBadge({ zone }: { zone: EcoZone }) {
  return <Badge tone={zoneTone[zone]}>{zone}</Badge>
}

export const statusTone: Record<HealthStatus, Tone> = {
  Thriving: 'emerald',
  'Needs December Mulch': 'amber',
  'Dry-Season Check': 'rose',
}

export function StatusBadge({ status }: { status: HealthStatus }) {
  return (
    <Badge tone={statusTone[status]} dot>
      {status}
    </Badge>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="display-title text-2xl sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  variant = 'drawer',
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  variant?: 'drawer' | 'center'
}) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const header = (
    <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#0B120F]/95 px-5 py-5 backdrop-blur sm:px-7">
      <div className="min-w-0">
        {subtitle && <p className="eyebrow mb-1.5">{subtitle}</p>}
        <div className="min-w-0 font-display text-2xl leading-tight text-white">{title}</div>
      </div>
      <button type="button" onClick={onClose} className="icon-btn shrink-0" aria-label="Close dialog">
        <X className="h-4 w-4" />
      </button>
    </div>
  )

  if (variant === 'center') {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center p-4">
        <button
          type="button"
          aria-label="Close dialog"
          className="absolute inset-0 cursor-default bg-ink/80 backdrop-blur-sm"
          onClick={onClose}
        />
        <div
          role="dialog"
          aria-modal="true"
          className="relative flex max-h-[90vh] w-full max-w-2xl animate-fade-up flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0B120F] shadow-2xl"
        >
          {header}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">{children}</div>
          {footer && <div className="border-t border-white/10 px-5 py-4 sm:px-7">{footer}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 cursor-default bg-ink/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex h-full w-full max-w-xl animate-drawer-in flex-col border-l border-white/10 bg-[#0B120F] shadow-2xl"
      >
        {header}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">{children}</div>
        {footer && (
          <div className="border-t border-white/10 bg-[#0B120F]/95 px-5 py-4 sm:px-7">{footer}</div>
        )}
      </div>
    </div>
  )
}

export function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-brand">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        <p className="mt-0.5 text-sm font-medium leading-snug text-slate-200">{value}</p>
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400">
        {icon}
      </div>
      <h3 className="font-display text-xl text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
