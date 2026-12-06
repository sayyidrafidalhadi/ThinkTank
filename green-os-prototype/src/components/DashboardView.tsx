import { useMemo, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ChevronDown,
  CloudRain,
  Droplets,
  Handshake,
  Heart,
  Landmark,
  Layers3,
  Leaf,
  MapPin,
  Network,
  QrCode,
  Recycle,
  ScanLine,
  ShieldCheck,
  Sprout,
  Sun,
  TreePine,
} from 'lucide-react'
import { pillars, projectMeta, seasonalProtocols } from '../data/greenProjectData'
import type {
  BotanicalTag,
  EcoZone,
  NetworkFilter,
  Season,
  SegmentKpis,
} from '../types'
import { cn, formatCompact, formatNumber } from '../lib/utils'
import { Badge, Progress, SectionHeading, ZoneBadge, zoneTone } from './ui'

const networkOptions: Array<{
  id: NetworkFilter
  label: string
  short: string
  icon: typeof Leaf
}> = [
  { id: 'all', label: 'All 61+ campuses', short: 'All 61+', icon: Layers3 },
  { id: 'headquarters', label: 'Headquarters', short: 'HQ Poonoor', icon: Landmark },
  { id: 'residential', label: 'Residential wings', short: 'Residential', icon: Building2 },
  { id: 'affiliated', label: 'Affiliated chapters', short: 'Affiliated', icon: MapPin },
]

const pillarIcons = {
  shield: ShieldCheck,
  sprout: Sprout,
  heart: Heart,
}

const ecoZones: EcoZone[] = [
  'Phytolore Medicinal',
  'Tayyib Fruit Orchard',
  'Micro-Miyawaki Patch',
  'Native Canopy Buffer',
]

export function DashboardView({
  segment,
  tags,
  network,
  season,
  onNetworkChange,
  onSeasonChange,
  onOpenRegistry,
}: {
  segment: SegmentKpis
  tags: BotanicalTag[]
  network: NetworkFilter
  season: Season
  onNetworkChange: (network: NetworkFilter) => void
  onSeasonChange: (season: Season) => void
  onOpenRegistry: () => void
}) {
  const [openPillar, setOpenPillar] = useState('phytolore')

  const zoneCounts = useMemo(
    () =>
      ecoZones.map((zone) => ({
        zone,
        count: tags.filter((tag) => tag.zone === zone).length,
      })),
    [tags],
  )

  const handoverCount = useMemo(
    () => tags.reduce((total, tag) => total + tag.handovers.length, 0),
    [tags],
  )
  const thrivingCount = tags.filter((tag) => tag.status === 'Thriving').length
  const thrivingShare = tags.length ? Math.round((thrivingCount / tags.length) * 100) : 0
  const adoption = Math.round((segment.adopted / segment.plots) * 100)
  const protocol = seasonalProtocols[season]
  const protocolStatValue =
    season === 'summer' ? formatNumber(Math.round(segment.adopted * 1.6)) : protocol.statValue

  return (
    <div className="space-y-10">
      {/* Institutional hero */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#0C1A14] via-[#0B120F] to-ink p-6 shadow-card sm:p-10">
        <div className="pointer-events-none absolute inset-0 grain opacity-40" />
        <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-heritage/10 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
          <div>
            <div className="mb-5 flex flex-wrap gap-2">
              <Badge tone="emerald" dot>
                {projectMeta.milestone}
              </Badge>
              <Badge tone="amber">{projectMeta.festival}</Badge>
            </div>

            <h1 className="display-title text-4xl leading-[0.98] sm:text-5xl lg:text-[3.7rem]">
              From Plantation
              <span className="block italic text-brand-300">to Sustainability.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              An offline-ready operating console for the{' '}
              <span className="font-medium text-slate-200">{projectMeta.project}</span> — connecting
              QR botanical passports, hostel plot stewardship, <em className="not-italic text-slate-300">wudu</em>{' '}
              greywater loops and PRISM audits across the network.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                {projectMeta.hq}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5 text-brand" />
                {projectMeta.network}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="h-3.5 w-3.5 text-heritage-light" />
                Khalifah · Amanah · Tayyib
              </span>
            </div>

            <p className="mt-6 max-w-lg border-l border-heritage/40 pl-3 text-[11px] leading-relaxed text-slate-500">
              Grounded in {projectMeta.rector}&apos;s vision — ecological stewardship as a moral trust,
              cultivated across every residential campus.
            </p>
          </div>

          <NetworkOrbital />
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2">
          <span className="eyebrow-muted">Campus network</span>
          <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-2xl border border-white/10 bg-black/25 p-1.5">
            {networkOptions.map((option) => {
              const Icon = option.icon
              const active = option.id === network
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onNetworkChange(option.id)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition',
                    active
                      ? 'bg-brand/15 text-brand-200 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.25)]'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{option.label}</span>
                  <span className="sm:hidden">{option.short}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="eyebrow-muted">Seasonal defense mode</span>
          <div className="flex w-fit gap-1 rounded-2xl border border-white/10 bg-black/25 p-1.5">
            <button
              type="button"
              onClick={() => onSeasonChange('summer')}
              className={cn(
                'flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition',
                season === 'summer'
                  ? 'bg-heritage/15 text-heritage-light shadow-[inset_0_0_0_1px_rgba(217,119,6,0.3)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
              )}
            >
              <Sun className="h-3.5 w-3.5" />
              Summer dry-season
            </button>
            <button
              type="button"
              onClick={() => onSeasonChange('monsoon')}
              className={cn(
                'flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition',
                season === 'monsoon'
                  ? 'bg-brand/15 text-brand-200 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.25)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
              )}
            >
              <CloudRain className="h-3.5 w-3.5" />
              Monsoon zoning
            </button>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section>
        <SectionHeading
          eyebrow={`${segment.scope} · illustrative pilot dataset`}
          title="Stewardship measured beyond day one"
          description="A living snapshot of adoption, survival, circular water and zero-plastic discipline — the metrics PRISM audits use instead of sapling counts."
          actions={
            <button type="button" onClick={onOpenRegistry} className="btn-ghost">
              Open registry
              <ArrowRight className="h-4 w-4" />
            </button>
          }
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            icon={<Sprout className="h-4 w-4" />}
            label="Adopted botanical & canopy plots"
            value={formatNumber(segment.adopted)}
            suffix={`/ ${formatNumber(segment.plots)} plots`}
            progress={(segment.adopted / segment.plots) * 100}
            tone="emerald"
            note={`${adoption}% annual plot adoption · ${segment.campuses}`}
          />
          <KpiCard
            icon={<TreePine className="h-4 w-4" />}
            label="Survival beyond the sapling stage"
            value={`${segment.survival36.toFixed(1)}%`}
            suffix="36-month"
            progress={segment.survival36}
            tone="lime"
            note={`12-month survival ${segment.survival12.toFixed(1)}% · pilot target ≥ 85%`}
          />
          <KpiCard
            icon={<Droplets className="h-4 w-4" />}
            label="Greywater routed to root zones"
            value={formatCompact(segment.greywaterMonthly)}
            suffix="litres / month"
            progress={85}
            tone="sky"
            note="Reed-bed recovery factor 0.85 · gravel · sand · charcoal bio-filtration"
          />
          <KpiCard
            icon={<Recycle className="h-4 w-4" />}
            label="Zero-plastic & compost diversion"
            value={`${segment.zeroPlastic}`}
            suffix="/ 100"
            progress={segment.zeroPlastic}
            tone="amber"
            note={`${formatNumber(segment.compostMonthly)} kg/month hostel compost · ${segment.handover}% handover completion`}
          />
        </div>
      </section>

      {/* Core pillars */}
      <section>
        <SectionHeading
          eyebrow="Institutional philosophy"
          title="Three pillars, one moral framework"
          description="Tap a pillar to see how Khalifah, Amanah and Tayyib translate into daily campus operations."
        />
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {pillars.map((pillar, index) => {
            const Icon = pillarIcons[pillar.icon]
            const active = openPillar === pillar.id
            return (
              <button
                key={pillar.id}
                type="button"
                aria-expanded={active}
                onClick={() => setOpenPillar(active ? '' : pillar.id)}
                className={cn(
                  'group relative overflow-hidden rounded-3xl border p-5 text-left transition sm:p-6',
                  active
                    ? 'border-brand/30 bg-brand/[0.055] shadow-glow'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.045]',
                )}
              >
                <div className="pointer-events-none absolute -right-6 -top-8 font-display text-[7rem] leading-none text-white/[0.035]">
                  0{index + 1}
                </div>
                <div className="relative flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-2xl border transition',
                      active
                        ? 'border-brand/30 bg-brand/10 text-brand-300'
                        : 'border-white/10 bg-white/[0.04] text-slate-300',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 text-slate-500 transition-transform',
                      active && 'rotate-180 text-brand-300',
                    )}
                  />
                </div>
                <h3 className="relative mt-5 font-display text-lg leading-snug text-white">
                  {pillar.title}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-slate-400">{pillar.summary}</p>

                <div
                  className={cn(
                    'grid overflow-hidden transition-all duration-300',
                    active ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                  )}
                >
                  <div className="min-h-0">
                    <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
                      {pillar.detail}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {pillar.points.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Zoning + seasonal protocol */}
      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Ecological zoning</p>
              <h3 className="mt-2 font-display text-xl text-white">What the network is growing</h3>
            </div>
            <Badge tone="slate">{tags.length} QR tags in view</Badge>
          </div>

          <div className="mt-6 space-y-4">
            {zoneCounts.map(({ zone, count }) => {
              const share = tags.length ? Math.round((count / tags.length) * 100) : 0
              return (
                <div key={zone}>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <ZoneBadge zone={zone} />
                    <span className="text-xs font-medium text-slate-400">
                      {count} <span className="text-slate-600">plot{count === 1 ? '' : 's'}</span> ·{' '}
                      {share}%
                    </span>
                  </div>
                  <Progress value={share} tone={zoneTone[zone]} />
                </div>
              )
            })}
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-black/20 py-3">
            <MiniStat
              icon={<QrCode className="h-3.5 w-3.5" />}
              value={String(tags.length)}
              label="Tagged plots"
            />
            <MiniStat
              icon={<Handshake className="h-3.5 w-3.5" />}
              value={String(handoverCount)}
              label="Handovers logged"
            />
            <MiniStat
              icon={<BadgeCheck className="h-3.5 w-3.5" />}
              value={`${thrivingShare}%`}
              label="Thriving now"
            />
          </div>
        </div>

        <div
          className={cn(
            'relative overflow-hidden rounded-3xl border p-5 sm:p-6',
            season === 'summer'
              ? 'border-heritage/25 bg-gradient-to-br from-heritage/[0.12] via-white/[0.02] to-transparent'
              : 'border-brand/25 bg-gradient-to-br from-brand/[0.12] via-white/[0.02] to-transparent',
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <span
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-2xl border',
                season === 'summer'
                  ? 'border-heritage/30 bg-heritage/10 text-heritage-light'
                  : 'border-brand/30 bg-brand/10 text-brand-300',
              )}
            >
              {season === 'summer' ? <Sun className="h-5 w-5" /> : <CloudRain className="h-5 w-5" />}
            </span>
            <Badge tone={season === 'summer' ? 'amber' : 'emerald'} dot>
              {protocol.window}
            </Badge>
          </div>
          <p className="eyebrow mt-5">{protocol.label}</p>
          <h3 className="mt-2 font-display text-xl leading-snug text-white">{protocol.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{protocol.summary}</p>

          <ul className="mt-5 space-y-2.5">
            {protocol.actions.map((action) => (
              <li key={action} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300">
                <span
                  className={cn(
                    'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                    season === 'summer'
                      ? 'border-heritage/30 bg-heritage/10 text-heritage-light'
                      : 'border-brand/30 bg-brand/10 text-brand-300',
                  )}
                >
                  <Check className="h-2.5 w-2.5" />
                </span>
                {action}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-end justify-between gap-4 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {protocol.statLabel}
              </p>
              <p className="mt-1 font-display text-2xl text-white">{protocolStatValue}</p>
            </div>
            <p className="max-w-[11rem] text-right text-[10px] leading-relaxed text-slate-500">
              {protocol.statNote}
            </p>
          </div>
        </div>
      </section>

      {/* Closing note */}
      <section className="flex flex-col gap-5 overflow-hidden rounded-3xl border border-heritage/20 bg-gradient-to-r from-heritage/[0.09] via-white/[0.02] to-transparent p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex gap-4">
          <span className="mt-1 hidden h-12 w-1 shrink-0 rounded-full bg-gradient-to-b from-heritage-light to-heritage/20 sm:block" />
          <div>
            <p className="max-w-2xl font-display text-lg leading-relaxed text-white/90 sm:text-xl">
              “{projectMeta.closing}”
            </p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-heritage-light/80">
              {projectMeta.institution} · {projectMeta.milestone}
            </p>
          </div>
        </div>
        <button type="button" onClick={onOpenRegistry} className="btn-secondary shrink-0">
          <ScanLine className="h-4 w-4" />
          Explore passports
        </button>
      </section>
    </div>
  )
}

function KpiCard({
  icon,
  label,
  value,
  suffix,
  progress,
  tone,
  note,
}: {
  icon: ReactNode
  label: string
  value: string
  suffix: string
  progress: number
  tone: 'emerald' | 'lime' | 'sky' | 'amber'
  note: string
}) {
  const iconTone: Record<'emerald' | 'lime' | 'sky' | 'amber', string> = {
    emerald: 'border-brand/25 bg-brand/[0.08] text-brand-300',
    lime: 'border-lime-400/25 bg-lime-400/[0.08] text-lime-300',
    sky: 'border-sky-400/25 bg-sky-400/[0.08] text-sky-300',
    amber: 'border-heritage/25 bg-heritage/[0.08] text-heritage-light',
  }

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.045] to-white/[0.015] p-5 transition hover:border-white/20">
      <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full border border-white/[0.06] bg-white/[0.015] transition group-hover:bg-white/[0.035]" />
      <div className="relative flex items-center justify-between">
        <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl border', iconTone[tone])}>
          {icon}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-600">
          Pilot metric
        </span>
      </div>
      <p className="relative mt-5 text-[11px] font-medium uppercase leading-relaxed tracking-[0.1em] text-slate-500">
        {label}
      </p>
      <div className="relative mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="stat-value">{value}</span>
        <span className="text-xs text-slate-500">{suffix}</span>
      </div>
      <Progress className="relative mt-4" value={progress} tone={tone} label={label} />
      <p className="relative mt-2.5 text-[11px] leading-relaxed text-slate-500">{note}</p>
    </div>
  )
}

function MiniStat({
  icon,
  value,
  label,
}: {
  icon: ReactNode
  value: string
  label: string
}) {
  return (
    <div className="px-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-slate-500">
        {icon}
        <span className="font-display text-lg text-white">{value}</span>
      </div>
      <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-slate-500">{label}</p>
    </div>
  )
}

function NetworkOrbital() {
  const outerDots = [12, 68, 132, 196, 252, 314]
  const innerDots = [38, 118, 218, 300]

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22),transparent_62%)]" />
      <svg viewBox="0 0 320 320" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <g className="animate-orbit-slow" style={{ transformOrigin: '160px 160px' }}>
          <circle cx="160" cy="160" r="142" fill="none" stroke="rgba(255,255,255,0.1)" strokeDasharray="2 9" />
          {outerDots.map((angle, index) => {
            const radians = (angle * Math.PI) / 180
            return (
              <circle
                key={angle}
                cx={160 + 142 * Math.cos(radians)}
                cy={160 + 142 * Math.sin(radians)}
                r={index % 3 === 0 ? 2.8 : 2}
                fill={index % 3 === 0 ? '#F59E0B' : '#34D399'}
                opacity={index % 3 === 0 ? 0.9 : 0.65}
              />
            )
          })}
        </g>
        <g className="animate-orbit-reverse" style={{ transformOrigin: '160px 160px' }}>
          <circle cx="160" cy="160" r="104" fill="none" stroke="rgba(16,185,129,0.22)" />
          {innerDots.map((angle) => {
            const radians = (angle * Math.PI) / 180
            return (
              <circle
                key={angle}
                cx={160 + 104 * Math.cos(radians)}
                cy={160 + 104 * Math.sin(radians)}
                r="2.4"
                fill="#6EE7B7"
                opacity="0.8"
              />
            )
          })}
        </g>
        <circle cx="160" cy="160" r="74" fill="none" stroke="rgba(255,255,255,0.08)" />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex h-32 w-32 flex-col items-center justify-center rounded-full border border-brand/25 bg-[#09120D]/90 text-center shadow-glow backdrop-blur-sm">
          <Leaf className="h-4 w-4 text-brand-300" />
          <p className="mt-1 font-display text-3xl leading-none text-white">61+</p>
          <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            campuses
          </p>
        </div>
      </div>

      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-slate-400 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-heritage" />
        HQ · Poonoor
      </div>
    </div>
  )
}
