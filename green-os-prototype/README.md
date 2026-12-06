# Madeenathunnoor GreenOS

An offline-ready interactive prototype for the **Jamia Madeenathunnoor Green Project** — *From Plantation to Sustainability*. Built for a live Think Tank stage demo, with zero external API dependencies.

**Stack:** React 18 · Vite · TypeScript · Tailwind CSS · Lucide icons · localStorage persistence.

## Run locally

```bash
cd green-os-prototype
npm install
npm run dev
```

Open the URL Vite prints (default `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Demo flow (after Slide 7)

1. **Network Pulse** — institutional header, core pillars, KPI cards, campus-network filter and summer/monsoon defense toggle.
2. **Botanical Registry** — search and filter QR-tagged plots, open a **digital botanical passport**, log a watering/health audit, execute an **annual batch handover**, or **register a new QR tag** live on stage.
3. **Circularity** — move the student/plot sliders to see wudu greywater, compost, saplings sustained and tanker trips avoided, with the formulas shown underneath.
4. **PRISM Audits** — ranked, sortable campus leaderboard with weighted scores, methodology and the day-1 vs 36-month argument.

All edits persist in the browser via `localStorage` (`madeenathunnoor.greenos.v1`). Use the reset icon in the navbar to restore the seeded pilot dataset before a new demo.

## Structure

```
src/
  App.tsx                        App shell, tabs, toast, footer
  components/
    Navbar.tsx
    DashboardView.tsx
    BotanicalRegistryView.tsx
    BotanicalPassport.tsx
    AddTagModal.tsx
    CircularityCalculator.tsx
    PrismAuditLeaderboard.tsx
    ui.tsx                       Badges, progress, modal, headings
  data/greenProjectData.ts       Campuses, QR passports, audits, pillars
  hooks/useGreenOS.ts           State, filters, audits, handovers, persistence
  lib/utils.ts                  Formatting, scoring, dates
  types.ts
```

## Calibration note

All figures are illustrative pilot targets and institutional benchmarks for the competition demo — not audited statistical absolutes. The calculator uses transparent per-capita assumptions documented on screen.
