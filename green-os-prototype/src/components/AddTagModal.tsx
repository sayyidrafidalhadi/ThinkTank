import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { CalendarDays, QrCode, Plus } from 'lucide-react'
import { campuses } from '../data/greenProjectData'
import type { AddTagInput, CampusType, BotanicalTag, EcoZone } from '../types'
import { todayIso } from '../lib/utils'
import { Modal } from './ui'

const zones: EcoZone[] = [
  'Phytolore Medicinal',
  'Tayyib Fruit Orchard',
  'Micro-Miyawaki Patch',
  'Native Canopy Buffer',
]

const campusGroupLabels: Record<CampusType, string> = {
  headquarters: 'Headquarters',
  residential: 'Residential wings',
  affiliated: 'Affiliated chapters',
}

interface TagForm {
  botanicalName: string
  localName: string
  zone: EcoZone
  campusId: string
  plantingDate: string
  custodian: string
  notes: string
}

const emptyForm: TagForm = {
  botanicalName: '',
  localName: '',
  zone: 'Phytolore Medicinal',
  campusId: 'mdn-pnr',
  plantingDate: todayIso(),
  custodian: '',
  notes: '',
}

export function AddTagModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (input: AddTagInput) => BotanicalTag | null
}) {
  const [form, setForm] = useState<TagForm>(emptyForm)

  useEffect(() => {
    if (open) setForm({ ...emptyForm, plantingDate: todayIso() })
  }, [open])

  const update = <K extends keyof TagForm>(key: K, value: TagForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const created = onCreate(form)
    if (created) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="center"
      subtitle="Live stage registration · offline"
      title="Register a QR botanical tag"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="register-botanical-tag" className="btn-primary">
            <Plus className="h-4 w-4" />
            Register tag
          </button>
        </div>
      }
    >
      <form id="register-botanical-tag" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/[0.05] px-4 py-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-300">
            <QrCode className="h-4 w-4" />
          </span>
          <p className="text-[11px] leading-relaxed text-slate-400">
            The tag ID is generated from the campus code (for example{' '}
            <span className="font-mono text-slate-300">MDN-PNR-043</span>) and the passport is added
            instantly to the registry.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Botanical name" hint="Latin species name">
            <input
              required
              className="field"
              value={form.botanicalName}
              onChange={(event) => update('botanicalName', event.target.value)}
              placeholder="e.g. Garcinia gummi-gutta"
            />
          </Field>
          <Field label="Local name" hint="Shown on the passport">
            <input
              required
              className="field"
              value={form.localName}
              onChange={(event) => update('localName', event.target.value)}
              placeholder="e.g. Malabar Tamarind (Kudampuli)"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ecological zone">
            <select
              className="field"
              value={form.zone}
              onChange={(event) => update('zone', event.target.value as EcoZone)}
            >
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Campus">
            <select
              className="field"
              value={form.campusId}
              onChange={(event) => update('campusId', event.target.value)}
            >
              {(Object.keys(campusGroupLabels) as CampusType[]).map((type) => (
                <optgroup key={type} label={campusGroupLabels[type]}>
                  {campuses
                    .filter((campus) => campus.type === type)
                    .map((campus) => (
                      <option key={campus.id} value={campus.id}>
                        {campus.shortName}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Planting date">
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="date"
                className="field pl-10"
                max={todayIso()}
                value={form.plantingDate}
                onChange={(event) => update('plantingDate', event.target.value)}
              />
            </div>
          </Field>
          <Field label="Assigned custodian" hint="Hostel wing, club or batch">
            <input
              className="field"
              value={form.custodian}
              onChange={(event) => update('custodian', event.target.value)}
              placeholder="e.g. Hostel Wing B — Room 204"
            />
          </Field>
        </div>

        <Field label="Field notes" hint="Optional stewardship context">
          <textarea
            rows={3}
            className="field resize-none"
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
            placeholder="Species story, soil conditions or care schedule…"
          />
        </Field>
      </form>
    </Modal>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-300">{label}</span>
        {hint && <span className="text-[9px] text-slate-600">{hint}</span>}
      </span>
      {children}
    </label>
  )
}
