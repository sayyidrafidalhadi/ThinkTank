import { useEffect, useState } from 'react'
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Droplets,
  Handshake,
  History,
  Leaf,
  MapPin,
  ShieldCheck,
  Sprout,
  UserRound,
} from 'lucide-react'
import { campusById } from '../data/greenProjectData'
import type { BotanicalTag, HealthStatus } from '../types'
import { ageLabel, formatDate, monthsSince } from '../lib/utils'
import { Badge, InfoRow, Modal, StatusBadge, ZoneBadge } from './ui'

const auditStatuses: HealthStatus[] = ['Thriving', 'Needs December Mulch', 'Dry-Season Check']

const incomingBatches = [
  'Batch 2026–27 (Incoming Juniors)',
  'Batch 2027–28 (Junior Wing)',
  'Eco Club Core Team 2026–27',
  'PRISM Alumni Steward Circle',
  'Hostel Wing A — New Custodians',
]

export function BotanicalPassport({
  tag,
  onClose,
  onLogAudit,
  onHandover,
}: {
  tag: BotanicalTag | null
  onClose: () => void
  onLogAudit: (tagId: string, status: HealthStatus) => void
  onHandover: (tagId: string, incoming: string) => void
}) {
  const [auditStatus, setAuditStatus] = useState<HealthStatus>('Thriving')
  const [incoming, setIncoming] = useState(incomingBatches[0])

  useEffect(() => {
    if (tag) {
      setAuditStatus(tag.status)
      setIncoming(incomingBatches[0])
    }
  }, [tag])

  if (!tag) return null

  const campus = campusById.get(tag.campusId)
  const age = monthsSince(tag.plantingDate)
  const twelve = age >= 12
  const thirtySix = age >= 36

  return (
    <Modal
      open={Boolean(tag)}
      onClose={onClose}
      subtitle={`${tag.tag} · Digital botanical passport`}
      title={tag.localName}
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] leading-relaxed text-slate-500">
            Offline-ready · changes persist in this browser via localStorage
          </p>
          <button type="button" className="btn-ghost" onClick={onClose}>
            <Check className="h-4 w-4" />
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={tag.status} />
          <ZoneBadge zone={tag.zone} />
          <Badge tone="slate">{ageLabel(tag.plantingDate)} in ground</Badge>
        </div>

        <div>
          <p className="text-xs italic text-slate-500">{tag.botanicalName}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{tag.notes}</p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <InfoRow
            icon={<MapPin className="h-4 w-4" />}
            label="Campus"
            value={
              <>
                {campus?.shortName}
                <span className="block text-[11px] font-normal text-slate-500">{campus?.location}</span>
              </>
            }
          />
          <InfoRow
            icon={<CalendarDays className="h-4 w-4" />}
            label="Planting date"
            value={
              <>
                {formatDate(tag.plantingDate)}
                <span className="block text-[11px] font-normal text-slate-500">
                  Last audited {formatDate(tag.lastAudited)}
                </span>
              </>
            }
          />
          <InfoRow
            icon={<Droplets className="h-4 w-4" />}
            label="Irrigation feed"
            value={tag.irrigationFeed}
          />
          <InfoRow
            icon={<UserRound className="h-4 w-4" />}
            label="Assigned custodian"
            value={tag.custodian}
          />
          <InfoRow
            icon={<BadgeCheck className="h-4 w-4" />}
            label="12-month checkpoint"
            value={
              <span className="flex flex-wrap items-center gap-2">
                {twelve ? 'Audit cleared' : `${12 - age} mo to go`}
                <Badge tone={twelve ? 'emerald' : 'slate'}>{twelve ? 'Logged' : 'Upcoming'}</Badge>
              </span>
            }
          />
          <InfoRow
            icon={<ShieldCheck className="h-4 w-4" />}
            label="36-month checkpoint"
            value={
              <span className="flex flex-wrap items-center gap-2">
                {thirtySix ? 'Survival cleared' : `${36 - age} mo to go`}
                <Badge tone={thirtySix ? 'emerald' : 'slate'}>{thirtySix ? 'Logged' : 'Upcoming'}</Badge>
              </span>
            }
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <Leaf className="h-3.5 w-3.5 text-brand" />
            Canopy / plot
          </span>
          <span className="text-xs font-medium text-slate-200">{tag.canopy}</span>
        </div>

        <div className="rounded-2xl border border-brand/20 bg-brand/[0.05] p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-300">
              <Sprout className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Log watering & health audit</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Records a reed-bed drip cycle, updates the health status and timestamps the last audit.
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <select
              className="field sm:flex-1"
              value={auditStatus}
              onChange={(event) => setAuditStatus(event.target.value as HealthStatus)}
              aria-label="Audit health outcome"
            >
              {auditStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-primary shrink-0"
              onClick={() => onLogAudit(tag.tag, auditStatus)}
            >
              <Droplets className="h-4 w-4" />
              Log audit
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-heritage/20 bg-heritage/[0.05] p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-heritage/25 bg-heritage/10 text-heritage-light">
              <Handshake className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Execute annual batch handover</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Transfers custody with a timestamped stewardship record so plot care never resets when a
                batch graduates.
              </p>
            </div>
          </div>
          <p className="mt-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-[10px] text-slate-400">
            Outgoing custodian: <span className="font-medium text-slate-200">{tag.custodian}</span>
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <select
              className="field sm:flex-1"
              value={incoming}
              onChange={(event) => setIncoming(event.target.value)}
              aria-label="Incoming batch"
            >
              {incomingBatches.map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-secondary shrink-0"
              onClick={() => onHandover(tag.tag, incoming)}
            >
              <Handshake className="h-4 w-4" />
              Handover
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <History className="h-4 w-4 text-slate-500" />
              Stewardship record
            </h3>
            <Badge tone="slate">{tag.log.length} events</Badge>
          </div>
          <ol className="mt-4 max-h-64 space-y-4 overflow-y-auto border-l border-white/10 pl-4 pr-1">
            {tag.log.map((entry) => (
              <li key={entry.id} className="relative">
                <span
                  className={`absolute -left-[22px] top-1 h-3 w-3 rounded-full border-2 border-[#0B120F] ${
                    entry.kind === 'handover'
                      ? 'bg-heritage'
                      : entry.kind === 'registration'
                        ? 'bg-sky-400'
                        : 'bg-brand'
                  }`}
                />
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <p className="text-xs font-medium text-slate-200">{entry.title}</p>
                  <span className="text-[10px] text-slate-600">{formatDate(entry.date)}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{entry.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Modal>
  )
}
