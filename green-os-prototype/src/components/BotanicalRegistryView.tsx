import { useMemo, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Droplets,
  Handshake,
  MapPin,
  Plus,
  QrCode,
  Search,
  SlidersHorizontal,
  UserRound,
  X,
} from 'lucide-react'
import { campusById } from '../data/greenProjectData'
import type { AddTagInput, BotanicalTag, EcoZone, HealthStatus } from '../types'
import { cn, formatDate } from '../lib/utils'
import {
  Badge,
  EmptyState,
  SectionHeading,
  StatusBadge,
  ZoneBadge,
  zoneTone,
} from './ui'
import { BotanicalPassport } from './BotanicalPassport'
import { AddTagModal } from './AddTagModal'

const zones: EcoZone[] = [
  'Phytolore Medicinal',
  'Tayyib Fruit Orchard',
  'Micro-Miyawaki Patch',
  'Native Canopy Buffer',
]

const statuses: HealthStatus[] = ['Thriving', 'Needs December Mulch', 'Dry-Season Check']

const zoneGradient: Record<EcoZone, string> = {
  'Phytolore Medicinal': 'from-brand-600 via-brand-400 to-brand-200',
  'Tayyib Fruit Orchard': 'from-heritage-deep via-heritage to-heritage-light',
  'Micro-Miyawaki Patch': 'from-lime-600 via-lime-400 to-lime-200',
  'Native Canopy Buffer': 'from-sky-600 via-sky-400 to-sky-200',
}

export function BotanicalRegistryView({
  tags,
  onLogAudit,
  onHandover,
  onCreateTag,
  onNotify,
}: {
  tags: BotanicalTag[]
  onLogAudit: (tagId: string, status: HealthStatus) => void
  onHandover: (tagId: string, incoming: string) => void
  onCreateTag: (input: AddTagInput) => BotanicalTag | null
  onNotify: (message: string) => void
}) {
  const [query, setQuery] = useState('')
  const [zoneFilter, setZoneFilter] = useState<'all' | EcoZone>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | HealthStatus>('all')
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return tags.filter((tag) => {
      const campus = campusById.get(tag.campusId)
      const matchesQuery =
        !needle ||
        [tag.tag, tag.localName, tag.botanicalName, tag.custodian, campus?.name ?? '']
          .join(' ')
          .toLowerCase()
          .includes(needle)
      const matchesZone = zoneFilter === 'all' || tag.zone === zoneFilter
      const matchesStatus = statusFilter === 'all' || tag.status === statusFilter
      return matchesQuery && matchesZone && matchesStatus
    })
  }, [tags, query, zoneFilter, statusFilter])

  const selectedTag = tags.find((tag) => tag.tag === selectedTagId) ?? null
  const handoverCount = tags.reduce((total, tag) => total + tag.handovers.length, 0)
  const mulchCount = tags.filter((tag) => tag.status === 'Needs December Mulch').length
  const checkCount = tags.filter((tag) => tag.status === 'Dry-Season Check').length

  const hasFilters = query.trim() !== '' || zoneFilter !== 'all' || statusFilter !== 'all'

  const clearFilters = () => {
    setQuery('')
    setZoneFilter('all')
    setStatusFilter('all')
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Core interactive demo"
        title="QR Botanical Registry"
        description="Every tree, medicinal bed and Miyawaki patch carries a digital passport: species data, irrigation feed, health audits and a formal handover chain so care never resets with a graduating batch."
        actions={
          <>
            <Badge tone="slate">{tags.length} passports</Badge>
            <button type="button" className="btn-primary" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Register QR tag
            </button>
          </>
        }
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <RegistryStat icon={<QrCode className="h-4 w-4" />} value={tags.length} label="QR-tagged plots" tone="emerald" />
        <RegistryStat
          icon={<Droplets className="h-4 w-4" />}
          value={tags.length - mulchCount - checkCount}
          label="Thriving now"
          tone="lime"
        />
        <RegistryStat icon={<CalendarDays className="h-4 w-4" />} value={mulchCount + checkCount} label="Winter watchlist" tone="amber" />
        <RegistryStat icon={<Handshake className="h-4 w-4" />} value={handoverCount} label="Handovers recorded" tone="sky" />
      </div>

      <div className="surface mt-4 p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tag ID, species, custodian or campus…"
                className="field pl-10"
                aria-label="Search botanical registry"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>
                Showing <span className="font-medium text-slate-300">{filtered.length}</span> of {tags.length}
              </span>
              {hasFilters && (
                <button type="button" onClick={clearFilters} className="text-brand-300 hover:text-brand-200">
                  Reset filters
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                <SlidersHorizontal className="h-3 w-3" />
                Zone
              </span>
              <FilterChip active={zoneFilter === 'all'} onClick={() => setZoneFilter('all')}>
                All zones
              </FilterChip>
              {zones.map((zone) => (
                <FilterChip
                  key={zone}
                  active={zoneFilter === zone}
                  onClick={() => setZoneFilter(zone)}
                  tone={zoneTone[zone]}
                >
                  {zone}
                </FilterChip>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Health
              </span>
              <FilterChip active={statusFilter === 'all'} onClick={() => setStatusFilter('all')}>
                Any status
              </FilterChip>
              {statuses.map((status) => (
                <FilterChip
                  key={status}
                  active={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                  tone={status === 'Thriving' ? 'emerald' : status === 'Needs December Mulch' ? 'amber' : 'rose'}
                >
                  {status}
                </FilterChip>
              ))}
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No passports match this view"
            description="Try a different zone, health status or campus filter — or register a new QR botanical tag for the demo."
            action={
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  clearFilters()
                  setAddOpen(true)
                }}
              >
                <Plus className="h-4 w-4" />
                Register a new tag
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tag) => {
            const campus = campusById.get(tag.campusId)
            return (
              <button
                key={tag.tag}
                type="button"
                onClick={() => setSelectedTagId(tag.tag)}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5 text-left transition duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05] hover:shadow-card"
              >
                <span
                  className={cn(
                    'absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-80 transition group-hover:opacity-100',
                    zoneGradient[tag.zone],
                  )}
                />
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.1em] text-slate-500">{tag.tag}</span>
                  <StatusBadge status={tag.status} />
                </div>

                <p className="mt-4 font-display text-lg leading-snug text-white transition group-hover:text-brand-100">
                  {tag.localName}
                </p>
                <p className="mt-1 text-xs italic text-slate-500">{tag.botanicalName}</p>
                <div className="mt-3">
                  <ZoneBadge zone={tag.zone} />
                </div>

                <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-[11px] text-slate-400">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span className="truncate">{campus?.shortName}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span className="truncate">{tag.custodian}</span>
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                    <CalendarDays className="h-3 w-3" />
                    Audited {formatDate(tag.lastAudited)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-brand-300" />
                </div>
              </button>
            )
          })}
        </div>
      )}

      <BotanicalPassport
        tag={selectedTag}
        onClose={() => setSelectedTagId(null)}
        onLogAudit={(tagId, status) => {
          onLogAudit(tagId, status)
          onNotify(`Watering & health audit logged · ${tagId}`)
        }}
        onHandover={(tagId, incoming) => {
          onHandover(tagId, incoming)
          onNotify(`Annual handover recorded · ${tagId}`)
        }}
      />

      <AddTagModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={(input) => {
          const created = onCreateTag(input)
          if (created) {
            onNotify(`QR tag ${created.tag} registered to the registry`)
            setSelectedTagId(created.tag)
          }
          return created
        }}
      />
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
  tone = 'emerald',
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
  tone?: 'emerald' | 'amber' | 'lime' | 'rose' | 'sky' | 'slate'
}) {
  const activeTone: Record<'emerald' | 'amber' | 'lime' | 'rose' | 'sky' | 'slate', string> = {
    emerald: 'border-brand/40 bg-brand/10 text-brand-200',
    amber: 'border-heritage/40 bg-heritage/10 text-heritage-light',
    lime: 'border-lime-400/40 bg-lime-400/10 text-lime-200',
    rose: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
    sky: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
    slate: 'border-white/20 bg-white/[0.06] text-white',
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-2.5 py-1 text-[10px] font-medium transition',
        active ? activeTone[tone] : 'border-white/10 bg-white/[0.02] text-slate-500 hover:text-slate-300',
      )}
    >
      {children}
    </button>
  )
}

function RegistryStat({
  icon,
  value,
  label,
  tone,
}: {
  icon: ReactNode
  value: number
  label: string
  tone: 'emerald' | 'lime' | 'amber' | 'sky'
}) {
  const toneClass: Record<'emerald' | 'lime' | 'amber' | 'sky', string> = {
    emerald: 'text-brand-300',
    lime: 'text-lime-300',
    amber: 'text-heritage-light',
    sky: 'text-sky-300',
  }
  return (
    <div className="surface-soft flex items-center gap-3 px-4 py-3">
      <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04]', toneClass[tone])}>
        {icon}
      </span>
      <div>
        <p className="font-display text-xl leading-none text-white">{value}</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</p>
      </div>
    </div>
  )
}
