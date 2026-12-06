import { useCallback, useEffect, useState } from 'react'
import { Check, Leaf } from 'lucide-react'
import { Navbar } from './components/Navbar'
import { DashboardView } from './components/DashboardView'
import { BotanicalRegistryView } from './components/BotanicalRegistryView'
import { CircularityCalculator } from './components/CircularityCalculator'
import { PrismAuditLeaderboard } from './components/PrismAuditLeaderboard'
import { Badge } from './components/ui'
import { useGreenOS } from './hooks/useGreenOS'
import { projectMeta, segments } from './data/greenProjectData'
import type { TabId } from './types'

interface Toast {
  id: number
  message: string
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [toast, setToast] = useState<Toast | null>(null)
  const greenos = useGreenOS()

  const notify = useCallback((message: string) => {
    const id = Date.now() + Math.random()
    setToast({ id, message })
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 3600)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeTab])

  const segment = segments[greenos.settings.network]

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>

      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onReset={() => {
          greenos.resetDemo()
          notify('Demo data reset to the seeded pilot dataset')
        }}
      />

      <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            segment={segment}
            tags={greenos.filteredTags}
            network={greenos.settings.network}
            season={greenos.settings.season}
            onNetworkChange={greenos.setNetwork}
            onSeasonChange={greenos.setSeason}
            onOpenRegistry={() => setActiveTab('registry')}
          />
        )}

        {activeTab === 'registry' && (
          <BotanicalRegistryView
            tags={greenos.tags}
            onLogAudit={greenos.logAudit}
            onHandover={greenos.executeHandover}
            onCreateTag={greenos.addTag}
            onNotify={notify}
          />
        )}

        {activeTab === 'calculator' && <CircularityCalculator segment={segment} />}

        {activeTab === 'audits' && (
          <PrismAuditLeaderboard
            audits={greenos.filteredAudits}
            network={greenos.settings.network}
            onNetworkChange={greenos.setNetwork}
          />
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="border-t border-white/10 pt-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-300">
                <Leaf className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">
                  {projectMeta.institution} <span className="text-brand-300">GreenOS</span>
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {projectMeta.hq} · {projectMeta.network}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="emerald">Offline · localStorage</Badge>
              <Badge tone="slate">React + Vite + TypeScript</Badge>
              <Badge tone="amber">Illustrative pilot dataset</Badge>
            </div>
          </div>
          <p className="mt-4 max-w-4xl text-[10px] leading-relaxed text-slate-600">
            Calibration note: figures throughout GreenOS are illustrative pilot targets and
            institutional benchmarks for the Think Tank demonstration, not audited statistical
            absolutes. Registry edits, health audits and handovers persist only in this browser so the
            prototype can run fully offline during the live stage demo.
          </p>
        </div>
      </footer>

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="fixed inset-x-4 bottom-5 z-[60] mx-auto flex max-w-md animate-toast-in items-center gap-3 rounded-2xl border border-brand/30 bg-[#0B120F] px-4 py-3 shadow-2xl"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand-300">
            <Check className="h-3.5 w-3.5" />
          </span>
          <p className="text-xs leading-relaxed text-slate-200">{toast.message}</p>
        </div>
      )}
    </div>
  )
}
