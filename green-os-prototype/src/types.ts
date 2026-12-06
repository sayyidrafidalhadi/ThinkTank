export type CampusType = 'headquarters' | 'residential' | 'affiliated'
export type NetworkFilter = 'all' | CampusType

export type EcoZone =
  | 'Phytolore Medicinal'
  | 'Tayyib Fruit Orchard'
  | 'Micro-Miyawaki Patch'
  | 'Native Canopy Buffer'

export type HealthStatus = 'Thriving' | 'Needs December Mulch' | 'Dry-Season Check'
export type Season = 'summer' | 'monsoon'
export type TabId = 'dashboard' | 'registry' | 'calculator' | 'audits'

export interface Campus {
  id: string
  code: string
  prefix: string
  name: string
  shortName: string
  type: CampusType
  location: string
  students: number
  plots: number
}

export interface HandoverRecord {
  id: string
  date: string
  from: string
  to: string
}

export interface StewardshipEntry {
  id: string
  date: string
  kind: 'audit' | 'handover' | 'registration'
  title: string
  note: string
}

export interface BotanicalTag {
  tag: string
  botanicalName: string
  localName: string
  zone: EcoZone
  campusId: string
  plantingDate: string
  status: HealthStatus
  lastAudited: string
  irrigationFeed: string
  custodian: string
  canopy: string
  notes: string
  handovers: HandoverRecord[]
  log: StewardshipEntry[]
}

export interface CampusAudit {
  campusId: string
  survival12: number
  survival36: number
  circularity: number
  zeroPlastic: number
  handover: number
  lastAudit: string
}

export interface SegmentKpis {
  id: NetworkFilter
  label: string
  shortLabel: string
  scope: string
  campuses: string
  students: number
  plots: number
  adopted: number
  survival12: number
  survival36: number
  greywaterMonthly: number
  compostMonthly: number
  zeroPlastic: number
  handover: number
}

export interface Pillar {
  id: string
  title: string
  icon: 'shield' | 'sprout' | 'heart'
  summary: string
  detail: string
  points: string[]
}

export interface SeasonalProtocol {
  id: Season
  label: string
  window: string
  title: string
  summary: string
  actions: string[]
  statLabel: string
  statValue: string
  statNote: string
}

export interface AddTagInput {
  botanicalName: string
  localName: string
  zone: EcoZone
  campusId: string
  plantingDate: string
  custodian: string
  notes: string
}

export interface GreenOSSettings {
  network: NetworkFilter
  season: Season
}

export interface GreenOSStore {
  version: 1
  tags: BotanicalTag[]
  audits: CampusAudit[]
  settings: GreenOSSettings
}
