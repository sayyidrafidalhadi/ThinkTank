import { useCallback, useEffect, useMemo, useState } from 'react'
import { campusById, seedStore } from '../data/greenProjectData'
import type {
  AddTagInput,
  BotanicalTag,
  CampusAudit,
  GreenOSSettings,
  GreenOSStore,
  HealthStatus,
  NetworkFilter,
  Season,
} from '../types'
import { todayIso, uid } from '../lib/utils'

const STORAGE_KEY = 'madeenathunnoor.greenos.v1'

function cloneSeed(): GreenOSStore {
  return JSON.parse(JSON.stringify(seedStore)) as GreenOSStore
}

function loadStore(): GreenOSStore {
  if (typeof window === 'undefined') return cloneSeed()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneSeed()
    const parsed = JSON.parse(raw) as Partial<GreenOSStore>
    if (parsed.version !== 1 || !Array.isArray(parsed.tags) || !Array.isArray(parsed.audits)) {
      return cloneSeed()
    }
    return {
      version: 1,
      tags: parsed.tags,
      audits: parsed.audits,
      settings: {
        network: parsed.settings?.network ?? 'all',
        season: parsed.settings?.season ?? 'summer',
      },
    }
  } catch {
    return cloneSeed()
  }
}

function nextTagId(tags: BotanicalTag[], campusId: string) {
  const campus = campusById.get(campusId)
  const prefix = campus?.prefix ?? 'MDN-PNR'
  const matching = tags
    .filter((tag) => tag.tag.startsWith(`${prefix}-`))
    .map((tag) => Number.parseInt(tag.tag.slice(prefix.length + 1), 10))
    .filter((value) => Number.isFinite(value))
  const next = matching.length ? Math.max(...matching) + 1 : 1
  return `${prefix}-${String(next).padStart(3, '0')}`
}

export function useGreenOS() {
  const [store, setStore] = useState<GreenOSStore>(loadStore)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch {
      // Storage can be unavailable in private mode; the in-memory demo still works.
    }
  }, [store])

  const setNetwork = useCallback((network: NetworkFilter) => {
    setStore((current) => ({
      ...current,
      settings: { ...current.settings, network },
    }))
  }, [])

  const setSeason = useCallback((season: Season) => {
    setStore((current) => ({
      ...current,
      settings: { ...current.settings, season },
    }))
  }, [])

  const logAudit = useCallback((tagId: string, status: HealthStatus, waterLiters = 18) => {
    const now = new Date()
    const logId = uid('log')
    setStore((current) => ({
      ...current,
      tags: current.tags.map((tag) => {
        if (tag.tag !== tagId) return tag
        const zoneFactor =
          tag.zone === 'Micro-Miyawaki Patch' ? 2.4 : tag.zone === 'Native Canopy Buffer' ? 1.6 : 1
        const litres = Math.round(waterLiters * zoneFactor)
        return {
          ...tag,
          status,
          lastAudited: now.toISOString().slice(0, 10),
          log: [
            {
              id: logId,
              date: now.toISOString(),
              kind: 'audit' as const,
              title: `Watering & health audit — ${status}`,
              note: `Reed-bed drip logged · ${litres} L delivered · audit timestamped by custodian.`,
            },
            ...tag.log,
          ],
        }
      }),
    }))
  }, [])

  const executeHandover = useCallback((tagId: string, incoming: string) => {
    const now = new Date()
    const recordId = uid('ho')
    const logId = uid('log')
    setStore((current) => ({
      ...current,
      tags: current.tags.map((tag) => {
        if (tag.tag !== tagId) return tag
        const record = {
          id: recordId,
          date: now.toISOString().slice(0, 10),
          from: tag.custodian,
          to: incoming,
        }
        return {
          ...tag,
          custodian: incoming,
          handovers: [record, ...tag.handovers],
          log: [
            {
              id: logId,
              date: now.toISOString(),
              kind: 'handover' as const,
              title: 'Annual stewardship handover executed',
              note: `${tag.custodian} → ${incoming} · timestamped record so plot care never resets.`,
            },
            ...tag.log,
          ],
        }
      }),
    }))
  }, [])

  const addTag = useCallback(
    (input: AddTagInput): BotanicalTag => {
      const now = new Date()
      const tagId = nextTagId(store.tags, input.campusId)
      const created: BotanicalTag = {
        tag: tagId,
        botanicalName: input.botanicalName.trim(),
        localName: input.localName.trim(),
        zone: input.zone,
        campusId: input.campusId,
        plantingDate: input.plantingDate || todayIso(),
        status: 'Thriving',
        lastAudited: todayIso(),
        irrigationFeed: 'Wudu Reed Bed #1 — gravel · sand · charcoal',
        custodian: input.custodian.trim() || 'Eco Club — New Steward',
        canopy: 'Newly registered plot',
        notes: input.notes.trim() || 'Registered live from the GreenOS pilot console.',
        handovers: [],
        log: [
          {
            id: uid('log'),
            date: now.toISOString(),
            kind: 'registration',
            title: 'QR botanical tag registered',
            note: 'Weatherproof QR plate assigned · species profile added to the GreenOS registry.',
          },
        ],
      }
      setStore((current) => ({
        ...current,
        tags: [created, ...current.tags],
      }))
      return created
    },
    [store.tags],
  )

  const resetDemo = useCallback(() => {
    const fresh = cloneSeed()
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage failures and reset in memory.
    }
    setStore(fresh)
  }, [])

  const network = store.settings.network

  const filteredTags = useMemo(() => {
    if (network === 'all') return store.tags
    return store.tags.filter((tag) => campusById.get(tag.campusId)?.type === network)
  }, [network, store.tags])

  const filteredAudits = useMemo(() => {
    if (network === 'all') return store.audits
    return store.audits.filter((audit) => campusById.get(audit.campusId)?.type === network)
  }, [network, store.audits])

  const settings: GreenOSSettings = store.settings

  return {
    tags: store.tags,
    audits: store.audits,
    filteredTags,
    filteredAudits,
    settings,
    setNetwork,
    setSeason,
    logAudit,
    executeHandover,
    addTag,
    resetDemo,
  }
}

export type GreenOSController = ReturnType<typeof useGreenOS>
export type AuditRow = CampusAudit
