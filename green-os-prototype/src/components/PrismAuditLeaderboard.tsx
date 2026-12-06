import { useMemo, useState, type ReactNode } from 'react'
import {
  Building2,
  Info,
  Landmark,
  Layers3,
  MapPin,
  Scale,
  ShieldCheck,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import { campusById } from '../data/greenProjectData'
import type { CampusAudit, NetworkFilter } from '../types'
import { AUDIT_WEIGHTS, cn, compositeScore, formatDate } from '../lib/utils'
import { Badge, Progress, SectionHeading } from './ui'

type SortKey = 'composite' | 'survival36' | 'circularity' | 'zeroPlastic' | 'handover'
type AuditTone = 'emerald' | 'lime' | 'sky' | 'amber' | 'rose'

const sortOptions: Array<{ id: SortKey; label: string }> = [
  { id: 'composite', label: 'PRISM composite score' },
  { id: 'survival36', label: '36-month survival' },
  { id: 'circularity', label: 'Wudu & compost circularity' },
  { id: 'zeroPlastic', label: 'Zero-plastic compliance' },
  { id: 'handover', label: 'Batch handover completion' },
]

const metricDefs: Array<{
  key: 'survival12' | 'survival36' | 'circularity' | 'zeroPlastic' | 'handover'
  label: string
  short: string
  tone: AuditTone
}> = [
  { key: 'survival12', label: '12-month survival', short: '12-mo', tone: 'emerald' },
  { key: 'survival36', label: '36-month survival', short: '36-mo', tone: 'lime' },
  { key: 'circularity', label: 'Wudu & compost circularity', short: 'Circularity', tone: 'sky' },
  { key: 'zeroPlastic', label: 'Zero-plastic protocol', short: 'Zero-plastic', tone: 'emerald' },
  { key: 'handover', label: 'Batch handover completion', short: 'Handover', tone: 'amber' },
]

const networkScopes: Array<{ id: NetworkFilter; label: string; icon: typeof Layers3 }> = [
  { id: 'all', label: 'All', icon: Layers3 },
  { id: 'headquarters', label: 'HQ', icon: Landmark },
  { id: 'residential', label: 'Residential', icon: Building2 },
  { id: 'affiliated', label: 'Affiliated', icon: MapPin },
]

function median(values: number[]) {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function PrismAuditLeaderboard({
  audits,
  network,
  onNetworkChange,
}: {
  audits: CampusAudit[]
  network: NetworkFilter
  onNetworkChange: (network: NetworkFilter) => void
}) {
  const [sortKey, setSortKey] = useState<SortKey>('composite')

  const rows = useMemo(() => {
    return audits
      .map((audit) => ({
        ...audit,
        composite: compositeScore(audit),
        campus: campusById.get(audit.campusId),
      }))
      .sort((a, b) => b[sortKey] - a[sortKey])
  }, [audits, sortKey])

  const byComposite = useMemo(
    () => [...rows].sort((a, b) => b.composite - a.composite),
    [rows],
  )

  const scores = rows.map((row) => row.composite)
  const survivalScores = rows.map((row) => row.survival36)
  const handoverValues = rows.map((row) => row.handover)
  const handoverSpread = handoverValues.length
    ? Math.max(...handoverValues) - Math.min(...handoverValues)
    : 0
  const best = byComposite[0]
  const worst = byComposite[byComposite.length - 1]

  return (
    <div>
      <SectionHeading
        eyebrow="PRISM Foundation · 36-month rollout"
        title="Bi-annual green audit leaderboard"
        description="Campuses are ranked on evidence that survives the season: 12- and 36-month survival, water and compost circularity, zero-plastic protocol and completed batch handovers."
        actions={<Badge tone="amber" dot>Bi-annual audit cycle</Badge>}
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Network median score"
          value={scores.length ? median(scores).toFixed(1) : '—'}
          unit="/ 100"
          note={`${rows.length} audited camp${rows.length === 1 ? 'us' : 'uses'} in this scope`}
          tone="emerald"
        />
        <SummaryCard
          icon={<Trophy className="h-4 w-4" />}
          label="Top performer"
          value={best?.campus?.shortName ?? '—'}
          unit={best ? `${best.composite.toFixed(1)} / 100` : ''}
          note={best ? `${best.campus?.location}` : 'No campuses in scope'}
          tone="amber"
        />
        <SummaryCard
          icon={<ShieldCheck className="h-4 w-4" />}
          label="36-month survival median"
          value={survivalScores.length ? median(survivalScores).toFixed(1) : '—'}
          unit="%"
          note="Target ≥ 85% · replaces day-1 sapling counts"
          tone="lime"
        />
        <SummaryCard
          icon={<Scale className="h-4 w-4" />}
          label="Handover spread"
          value={String(handoverSpread)}
          unit="pts"
          note="Widest operating gap between campuses"
          tone="sky"
        />
      </div>

      <div className="surface mt-4 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-black/25 p-1.5">
            {networkScopes.map((scope) => {
              const Icon = scope.icon
              const active = network === scope.id
              return (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => onNetworkChange(scope.id)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition',
                    active
                      ? 'bg-brand/15 text-brand-200 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.25)]'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {scope.label}
                </button>
              )
            })}
          </div>

          <label className="flex items-center gap-2 text-[11px] text-slate-500">
            Rank by
            <select
              value={sortKey}
              onChange={(event) => setSortKey(event.target.value as SortKey)}
              className="field w-auto py-2 text-xs"
            >
              {sortOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-slate-500">
            No audits in this scope yet.
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[940px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-black/15 text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    <th className="px-5 py-3 font-semibold">Rank</th>
                    <th className="px-3 py-3 font-semibold">Campus</th>
                    {metricDefs.map((metric) => (
                      <th key={metric.key} className="px-3 py-3 text-center font-semibold" title={metric.label}>
                        {metric.short}
                      </th>
                    ))}
                    <th className="px-5 py-3 text-right font-semibold" title="Weighted PRISM composite score">
                      PRISM score
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {rows.map((row, index) => {
                    const rank = index + 1
                    return (
                      <tr
                        key={row.campusId}
                        className={cn(
                          'transition hover:bg-white/[0.025]',
                          rank === 1 && 'bg-brand/[0.025]',
                        )}
                      >
                        <td className="px-5 py-4">
                          <RankBadge rank={rank} />
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-medium text-white">{row.campus?.shortName}</p>
                            <TypeBadge type={row.campus?.type} />
                          </div>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {row.campus?.location} · audited {formatDate(row.lastAudit)}
                          </p>
                        </td>
                        {metricDefs.map((metric) => (
                          <td key={metric.key} className="px-3 py-4">
                            <MetricCell value={row[metric.key]} tone={metric.tone} />
                          </td>
                        ))}
                        <td className="px-5 py-4 text-right">
                          <ScorePill score={row.composite} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 p-4 md:hidden">
              {rows.map((row, index) => (
                <div key={row.campusId} className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <RankBadge rank={index + 1} />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-medium text-white">{row.campus?.shortName}</p>
                          <TypeBadge type={row.campus?.type} />
                        </div>
                        <p className="mt-0.5 text-[10px] text-slate-500">{row.campus?.location}</p>
                      </div>
                    </div>
                    <ScorePill score={row.composite} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                    {metricDefs.map((metric) => (
                      <div key={metric.key}>
                        <div className="mb-1 flex items-center justify-between gap-2 text-[9px] text-slate-500">
                          <span>{metric.short}</span>
                          <span className="font-mono text-[10px] text-slate-300">{row[metric.key]}</span>
                        </div>
                        <Progress value={row[metric.key]} tone={metric.tone} className="h-1" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="surface p-5 sm:p-6">
          <h3 className="inline-flex items-center gap-2 font-display text-lg text-white">
            <Scale className="h-4 w-4 text-brand" />
            How the PRISM score is weighted
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {AUDIT_WEIGHTS.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-slate-400"
              >
                {item.label}
                <span className="font-mono text-[10px] text-brand-300">{item.weight}%</span>
              </span>
            ))}
          </div>
          <p className="mt-4 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-slate-500">
            {best && worst
              ? `${best.campus?.shortName} leads this scope at ${best.composite.toFixed(1)}; ${worst.campus?.shortName} trails at ${worst.composite.toFixed(1)}. Handover completion shows the widest operating spread at ${handoverSpread} points.`
              : 'Add audits to compare leadership and operating gaps across the network.'}
          </p>
        </div>

        <div className="rounded-3xl border border-heritage/20 bg-gradient-to-br from-heritage/[0.08] to-transparent p-5 sm:p-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-heritage/25 bg-heritage/10 text-heritage-light">
            <Info className="h-4 w-4" />
          </span>
          <h3 className="mt-4 font-display text-lg leading-snug text-white">
            Why audits replace day-1 vanity metrics
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            A plantation photograph proves a sapling was planted. A PRISM audit proves it is still
            alive 36 months later — with a named custodian, a functioning water loop and a completed
            handover record. This is the evidence the network is optimising for.
          </p>
          <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
            Illustrative pilot dataset calibrated for stage demonstration — not audited institutional
            statistics.
          </p>
        </div>
      </div>
    </div>
  )
}

function RankBadge({ rank }: { rank: number }) {
  const styles =
    rank === 1
      ? 'border-heritage/40 bg-heritage/15 text-heritage-light'
      : rank === 2
        ? 'border-white/25 bg-white/10 text-slate-200'
        : rank === 3
          ? 'border-orange-400/30 bg-orange-400/10 text-orange-300'
          : 'border-white/10 bg-white/[0.03] text-slate-500'

  return (
    <span
      className={cn(
        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px]',
        styles,
      )}
    >
      {String(rank).padStart(2, '0')}
    </span>
  )
}

function TypeBadge({ type }: { type?: 'headquarters' | 'residential' | 'affiliated' }) {
  if (!type) return null
  const label = type === 'headquarters' ? 'HQ' : type === 'residential' ? 'Residential' : 'Affiliated'
  const tone = type === 'headquarters' ? 'amber' : type === 'residential' ? 'emerald' : 'sky'
  return <Badge tone={tone}>{label}</Badge>
}

function MetricCell({ value, tone }: { value: number; tone: AuditTone }) {
  return (
    <div className="mx-auto w-[86px]">
      <p className="mb-1.5 text-center font-mono text-[11px] text-slate-300">{value}</p>
      <Progress value={value} tone={tone} className="h-1" />
    </div>
  )
}

function ScorePill({ score }: { score: number }) {
  const styles =
    score >= 85
      ? 'border-brand/35 bg-brand/10 text-brand-200'
      : score >= 70
        ? 'border-heritage/35 bg-heritage/10 text-heritage-light'
        : 'border-rose-400/35 bg-rose-400/10 text-rose-200'
  return (
    <span
      className={cn(
        'inline-flex min-w-[3.6rem] justify-center rounded-lg border px-2 py-1 font-mono text-xs font-semibold',
        styles,
      )}
    >
      {score.toFixed(1)}
    </span>
  )
}

function SummaryCard({
  icon,
  label,
  value,
  unit,
  note,
  tone,
}: {
  icon: ReactNode
  label: string
  value: string
  unit: string
  note: string
  tone: AuditTone
}) {
  const toneClasses: Record<AuditTone, string> = {
    emerald: 'border-brand/20 bg-brand/[0.06] text-brand-300',
    lime: 'border-lime-400/20 bg-lime-400/[0.06] text-lime-300',
    sky: 'border-sky-400/20 bg-sky-400/[0.06] text-sky-300',
    amber: 'border-heritage/20 bg-heritage/[0.06] text-heritage-light',
    rose: 'border-rose-400/20 bg-rose-400/[0.06] text-rose-300',
  }

  return (
    <div className="surface-soft p-4">
      <div className="flex items-center justify-between gap-2">
        <span className={cn('flex h-8 w-8 items-center justify-center rounded-xl border', toneClasses[tone])}>
          {icon}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-600">Audit</span>
      </div>
      <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
        <span className="font-display text-xl leading-tight text-white">{value}</span>
        <span className="text-[10px] text-slate-500">{unit}</span>
      </div>
      <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{note}</p>
    </div>
  )
}
