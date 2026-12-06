import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Droplets,
  FlaskConical,
  Info,
  Recycle,
  Sprout,
  Truck,
  Users,
} from 'lucide-react'
import type { SegmentKpis } from '../types'
import { cn, formatNumber } from '../lib/utils'
import { Badge, Progress, SectionHeading } from './ui'

const ASSUMPTIONS = {
  wuduLitresPerStudentDay: 4.2,
  reedBedRecovery: 0.85,
  hostelWasteKgPerStudentDay: 0.18,
  compostRecovery: 0.6,
  daysPerMonth: 30,
  saplingsPerPlot: 1.8,
  summerLitresPerSaplingDay: 9,
  tankerLitres: 6000,
}

function computeCircularity(students: number, plots: number) {
  const capturedDaily = students * ASSUMPTIONS.wuduLitresPerStudentDay
  const treatedDaily = capturedDaily * ASSUMPTIONS.reedBedRecovery
  const treatedMonthly = treatedDaily * ASSUMPTIONS.daysPerMonth
  const compostMonthly =
    students *
    ASSUMPTIONS.hostelWasteKgPerStudentDay *
    ASSUMPTIONS.compostRecovery *
    ASSUMPTIONS.daysPerMonth
  const saplings = Math.round(plots * ASSUMPTIONS.saplingsPerPlot)
  const peakDemandDaily = saplings * ASSUMPTIONS.summerLitresPerSaplingDay
  const coverage = peakDemandDaily > 0 ? (treatedDaily / peakDemandDaily) * 100 : 0
  const sustainedSaplings = Math.min(
    saplings,
    Math.floor(treatedDaily / ASSUMPTIONS.summerLitresPerSaplingDay),
  )
  const tankersAvoided = treatedMonthly / ASSUMPTIONS.tankerLitres

  return {
    capturedDaily,
    treatedDaily,
    treatedMonthly,
    compostMonthly,
    saplings,
    peakDemandDaily,
    coverage,
    sustainedSaplings,
    tankersAvoided,
  }
}

export function CircularityCalculator({ segment }: { segment: SegmentKpis }) {
  const [students, setStudents] = useState(600)
  const [plots, setPlots] = useState(220)

  const results = useMemo(() => computeCircularity(students, plots), [students, plots])

  const presets = [
    { label: 'HQ Markaz Garden', students: 1240, plots: 128 },
    { label: 'Residential wing', students: 320, plots: 86 },
    { label: 'Affiliated chapter', students: 180, plots: 48 },
    { label: 'Network average', students: 351, plots: 21 },
  ]

  const coverageTone = results.coverage >= 100 ? 'emerald' : results.coverage >= 60 ? 'lime' : 'amber'

  return (
    <div>
      <SectionHeading
        eyebrow="Closed-loop water & soil"
        title="Campus circularity calculator"
        description="Test the feasibility of the blueprint yourself: move the sliders to model a campus, then follow the transparent formulas behind every number."
        actions={<Badge tone="emerald" dot>Live estimation</Badge>}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <div className="surface p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-white">Your campus scenario</h3>
              <p className="mt-1 text-xs text-slate-500">{segment.scope}</p>
            </div>
            <Badge tone="slate">Interactive</Badge>
          </div>

          <div className="mt-7 space-y-7">
            <SliderField
              icon={<Users className="h-4 w-4" />}
              label="Residential students on campus"
              value={students}
              display={formatNumber(students)}
              unit="students"
              min={50}
              max={1500}
              step={10}
              onChange={setStudents}
            />
            <SliderField
              icon={<Sprout className="h-4 w-4" />}
              label="Active fruit, medicinal & Miyawaki plots"
              value={plots}
              display={formatNumber(plots)}
              unit="plots"
              min={20}
              max={1000}
              step={5}
              onChange={setPlots}
            />
          </div>

          <div className="mt-7 border-t border-white/10 pt-4">
            <p className="eyebrow-muted mb-2.5">Load a pilot scenario</p>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => {
                const active = students === preset.students && plots === preset.plots
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setStudents(preset.students)
                      setPlots(preset.plots)
                    }}
                    className={cn(
                      'rounded-xl border px-3 py-2 text-left text-[11px] font-medium transition',
                      active
                        ? 'border-brand/40 bg-brand/10 text-brand-200'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white',
                    )}
                  >
                    {preset.label}
                    <span className="mt-0.5 block text-[9px] font-normal text-slate-500">
                      {formatNumber(preset.students)} students · {preset.plots} plots
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-3 w-3 shrink-0" />
            Runs entirely in the browser. Values update instantly and need no external API during a
            live stage demo.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <OutputCard
            icon={<Droplets className="h-4 w-4" />}
            tone="sky"
            label="Wudu greywater treated"
            value={formatNumber(Math.round(results.treatedDaily))}
            unit="litres / day"
            note={`${formatNumber(Math.round(results.treatedMonthly))} L/month via gravel · sand · charcoal reed beds`}
          />
          <OutputCard
            icon={<Recycle className="h-4 w-4" />}
            tone="emerald"
            label="Hostel & canteen compost"
            value={formatNumber(Math.round(results.compostMonthly))}
            unit="kg / month"
            note="Aerobic conversion of kitchen bio-waste — reducing chemical fertiliser dependence"
          />
          <OutputCard
            icon={<Sprout className="h-4 w-4" />}
            tone="lime"
            label="Saplings sustained passively"
            value={formatNumber(results.sustainedSaplings)}
            unit={`of ${formatNumber(results.saplings)} saplings`}
            note="Survives exam & Ramadan summer breaks without manual tanker dependency"
          />
          <OutputCard
            icon={<Truck className="h-4 w-4" />}
            tone="amber"
            label="Tanker trips avoided"
            value={results.tankersAvoided.toFixed(1)}
            unit="trips / month"
            note="Equivalent 6,000 L tanker loads displaced by reed-bed recovery"
          />

          <div className="surface p-5 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">Peak summer irrigation coverage</h4>
              <Badge tone={coverageTone}>
                {results.coverage >= 100 ? 'Passive supply sufficient' : `${Math.round(results.coverage)}% covered`}
              </Badge>
            </div>
            <div className="mt-4">
              <div className="mb-2 flex items-end justify-between gap-3 text-xs">
                <span className="text-slate-500">
                  Supply{' '}
                  <span className="font-medium text-slate-200">
                    {formatNumber(Math.round(results.treatedDaily))} L/day
                  </span>
                </span>
                <span className="text-slate-500">
                  Peak demand{' '}
                  <span className="font-medium text-slate-200">
                    {formatNumber(Math.round(results.peakDemandDaily))} L/day
                  </span>
                </span>
              </div>
              <Progress value={Math.min(100, results.coverage)} tone={coverageTone} className="h-2.5" />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              {results.coverage >= 100
                ? 'Reed-bed recovery exceeds peak summer demand — the remaining flow can recharge campus groundwater.'
                : 'Reed-bed recovery covers part of peak demand; December leaf mulch and rain-harvest swales close the gap.'}
            </p>
          </div>
        </div>
      </div>

      <div className="surface mt-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="inline-flex items-center gap-2 font-display text-lg text-white">
            <FlaskConical className="h-4 w-4 text-brand" />
            Transparent estimation model
          </h3>
          <Badge tone="slate">Auditable assumptions</Badge>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <Formula
            label="Wudu greywater captured"
            expression="students × 4.2 L/day"
            value={`${formatNumber(students)} × 4.2 = ${formatNumber(Math.round(results.capturedDaily))} L/day`}
          />
          <Formula
            label="Reed-bed treated output"
            expression="captured × 0.85 recovery"
            value={`${formatNumber(Math.round(results.capturedDaily))} × 0.85 = ${formatNumber(Math.round(results.treatedDaily))} L/day`}
          />
          <Formula
            label="Compost output"
            expression="students × 0.18 kg/day × 0.60 × 30"
            value={`${formatNumber(students)} × 0.18 × 0.60 × 30 = ${formatNumber(Math.round(results.compostMonthly))} kg/month`}
          />
          <Formula
            label="Peak summer sapling demand"
            expression="plots × 1.8 saplings × 9 L/day"
            value={`${formatNumber(plots)} × 1.8 × 9 = ${formatNumber(Math.round(results.peakDemandDaily))} L/day`}
          />
        </div>
        <p className="mt-4 border-t border-white/10 pt-3 text-[10px] leading-relaxed text-slate-500">
          Illustrative pilot assumptions — not audited institutional statistics. The calculator is
          designed to show the logic of the closed loop and to support campus-level feasibility
          discussions during PRISM audits.
        </p>
      </div>
    </div>
  )
}

function SliderField({
  icon,
  label,
  value,
  display,
  unit,
  min,
  max,
  step,
  onChange,
}: {
  icon: ReactNode
  label: string
  value: number
  display: string
  unit: string
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}) {
  const fill = ((value - min) / (max - min)) * 100

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-brand">
            {icon}
          </span>
          {label}
        </span>
        <span className="text-right">
          <span className="font-display text-2xl leading-none text-white">{display}</span>
          <span className="ml-1 text-[10px] text-slate-500">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        className="mt-4"
        aria-label={label}
      />
      <div className="mt-1.5 flex justify-between text-[9px] text-slate-600">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  )
}

function OutputCard({
  icon,
  tone,
  label,
  value,
  unit,
  note,
}: {
  icon: ReactNode
  tone: 'emerald' | 'lime' | 'sky' | 'amber'
  label: string
  value: string
  unit: string
  note: string
}) {
  const toneClasses: Record<typeof tone, string> = {
    emerald: 'border-brand/20 bg-brand/[0.06] text-brand-300',
    lime: 'border-lime-400/20 bg-lime-400/[0.06] text-lime-300',
    sky: 'border-sky-400/20 bg-sky-400/[0.06] text-sky-300',
    amber: 'border-heritage/20 bg-heritage/[0.06] text-heritage-light',
  }

  return (
    <div className="surface flex flex-col p-5">
      <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl border', toneClasses[tone])}>
        {icon}
      </span>
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-display text-3xl leading-none text-white">{value}</span>
        <span className="text-[10px] text-slate-500">{unit}</span>
      </div>
      <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">{note}</p>
    </div>
  )
}

function Formula({
  label,
  expression,
  value,
}: {
  label: string
  expression: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/20 px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="text-[11px] font-medium text-slate-300">{label}</span>
        <span className="font-mono text-[9px] text-slate-600">{expression}</span>
      </div>
      <p className="mt-1.5 font-mono text-[11px] text-brand-200/90">{value}</p>
    </div>
  )
}
