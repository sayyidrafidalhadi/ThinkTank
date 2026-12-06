import { Droplets, LayoutDashboard, Leaf, RotateCcw, ScanLine, Trophy } from 'lucide-react'
import type { TabId } from '../types'
import { cn } from '../lib/utils'

const navItems: Array<{ id: TabId; label: string; short: string; icon: typeof Leaf }> = [
  { id: 'dashboard', label: 'Network Pulse', short: 'Pulse', icon: LayoutDashboard },
  { id: 'registry', label: 'Botanical Registry', short: 'Registry', icon: ScanLine },
  { id: 'calculator', label: 'Circularity', short: 'Circularity', icon: Droplets },
  { id: 'audits', label: 'PRISM Audits', short: 'Audits', icon: Trophy },
]

export function Navbar({
  activeTab,
  onTabChange,
  onReset,
}: {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  onReset: () => void
}) {
  const handleReset = () => {
    const confirmed = window.confirm(
      'Reset the GreenOS demo data? New tags, audits and handovers will return to the seeded pilot dataset.',
    )
    if (confirmed) onReset()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className="group flex items-center gap-3 text-left"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 via-brand-500 to-brand-700 text-ink shadow-[0_10px_30px_-12px_rgba(16,185,129,0.9)]">
              <Leaf className="h-5 w-5" strokeWidth={2.4} />
              <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-ink bg-heritage" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-tight text-white">
                Madeenathunnoor <span className="text-brand-300">GreenOS</span>
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Green Project · Pilot Console
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-medium transition',
                    active
                      ? 'bg-brand/10 text-brand-200'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 -bottom-[13px] h-px bg-gradient-to-r from-transparent via-brand to-transparent" />
                  )}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-200 sm:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
              </span>
              Live pilot
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={handleReset}
              title="Reset demo data"
              aria-label="Reset demo data"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 pb-2.5 lg:hidden" aria-label="Primary mobile">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition',
                  active
                    ? 'bg-brand/10 text-brand-200'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.short}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export { navItems }
