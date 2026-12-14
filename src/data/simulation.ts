/**
 * Browser-side fleet simulation. Everything here is synthetic demonstration
 * data: identifiers are prefixed DEMO-, zones are letters, figures are random.
 * No network calls, no real customer or company data.
 */
import { useSyncExternalStore } from 'react'

export type Status = 'operational' | 'warning' | 'offline'
export type Connectivity = 'online' | 'degraded' | 'lost'
export type IncidentKey = 'cashLow' | 'readerFault' | 'latency' | 'paperLow' | 'connectionLost' | 'dispenserJam'
export type EventKey = IncidentKey | 'restored' | 'resolved' | 'heartbeat' | 'transaction'

export interface Terminal {
  id: string
  zone: 'A' | 'B' | 'C' | 'D'
  status: Status
  connectivity: Connectivity
  availability: number // % over 30 days (simulated)
  cash: number // % fill
  incident: IncidentKey | null
  lastEvent: EventKey
  lastEventAt: number
}

export interface Alert {
  id: number
  terminalId: string
  incident: IncidentKey
  severity: 'warning' | 'offline'
  at: number
  acknowledged: boolean
}

export interface SimState {
  terminals: Terminal[]
  alerts: Alert[]
  activity: number[] // events per interval
  paused: boolean
  tick: number
}

const FLEET_SIZE = 24
const TICK_MS = 2500
const HISTORY = 48

// Deterministic PRNG so the initial fleet is identical on every visit.
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261211)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]

const WARNING_INCIDENTS: IncidentKey[] = ['cashLow', 'readerFault', 'latency', 'paperLow', 'dispenserJam']
const severityOf = (i: IncidentKey): 'warning' | 'offline' => (i === 'connectionLost' ? 'offline' : 'warning')

function makeFleet(): Terminal[] {
  const now = Date.now()
  return Array.from({ length: FLEET_SIZE }, (_, i) => ({
    id: `DEMO-ATM-${String(i + 1).padStart(2, '0')}`,
    zone: (['A', 'B', 'C', 'D'] as const)[i % 4],
    status: 'operational' as Status,
    connectivity: 'online' as Connectivity,
    availability: Math.round((96.2 + rand() * 3.7) * 10) / 10,
    cash: Math.round(35 + rand() * 60),
    incident: null,
    lastEvent: 'heartbeat' as EventKey,
    lastEventAt: now - Math.round(rand() * 60_000),
  }))
}

let alertSeq = 1
let state: SimState = (() => {
  const terminals = makeFleet()
  const alerts: Alert[] = []
  // A few pre-existing situations so the demo is never empty.
  const seedIncident = (idx: number, incident: IncidentKey) => {
    const t = terminals[idx]
    t.incident = incident
    t.status = severityOf(incident) === 'offline' ? 'offline' : 'warning'
    t.connectivity = incident === 'connectionLost' ? 'lost' : incident === 'latency' ? 'degraded' : 'online'
    t.lastEvent = incident
    if (incident === 'cashLow') t.cash = 9
    alerts.push({ id: alertSeq++, terminalId: t.id, incident, severity: severityOf(incident), at: Date.now() - (idx + 1) * 41_000, acknowledged: false })
  }
  seedIncident(1, 'cashLow') // DEMO-ATM-02
  seedIncident(4, 'connectionLost') // DEMO-ATM-05
  seedIncident(6, 'paperLow') // DEMO-ATM-07
  seedIncident(13, 'readerFault')
  return {
    terminals,
    alerts: alerts.sort((a, b) => b.at - a.at),
    activity: Array.from({ length: HISTORY }, () => Math.round(18 + rand() * 14)),
    paused: false,
    tick: 0,
  }
})()

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const commit = (next: Partial<SimState>) => {
  state = { ...state, ...next, tick: state.tick + 1 }
  emit()
}

function raise(t: Terminal, incident: IncidentKey): Alert {
  t.incident = incident
  t.status = severityOf(incident) === 'offline' ? 'offline' : 'warning'
  t.connectivity = incident === 'connectionLost' ? 'lost' : incident === 'latency' ? 'degraded' : 'online'
  t.lastEvent = incident
  t.lastEventAt = Date.now()
  if (incident === 'cashLow') t.cash = Math.min(t.cash, 10)
  return { id: alertSeq++, terminalId: t.id, incident, severity: severityOf(incident), at: Date.now(), acknowledged: false }
}

function heal(t: Terminal) {
  const wasLost = t.connectivity === 'lost'
  t.incident = null
  t.status = 'operational'
  t.connectivity = 'online'
  t.lastEvent = wasLost ? 'restored' : 'resolved'
  t.lastEventAt = Date.now()
  if (t.cash < 20) t.cash = 92
}

function step() {
  if (state.paused) return
  const terminals = state.terminals.map((t) => ({ ...t }))
  let alerts = state.alerts
  const healthy = terminals.filter((t) => t.status === 'operational')

  // background transactions & heartbeats
  for (let i = 0; i < 3; i++) {
    const t = pick(healthy.length ? healthy : terminals)
    t.lastEvent = rand() < 0.7 ? 'transaction' : 'heartbeat'
    t.lastEventAt = Date.now()
    if (t.lastEvent === 'transaction') t.cash = Math.max(5, t.cash - (rand() < 0.5 ? 1 : 0))
  }
  // occasionally a new incident (keep the fleet mostly healthy)
  const open = terminals.filter((t) => t.incident).length
  if (open < 6 && rand() < 0.16 && healthy.length) {
    const t = pick(healthy)
    alerts = [raise(t, rand() < 0.2 ? 'connectionLost' : pick(WARNING_INCIDENTS)), ...alerts]
  }
  // occasionally an acknowledged incident self-resolves (field team)
  const acked = alerts.filter((a) => a.acknowledged)
  if (acked.length && rand() < 0.2) {
    const a = pick(acked)
    const t = terminals.find((x) => x.id === a.terminalId)
    if (t) heal(t)
    alerts = alerts.filter((x) => x.id !== a.id)
  }
  const activity = [...state.activity.slice(1), Math.round(16 + rand() * 18 + (open > 3 ? 6 : 0))]
  commit({ terminals, alerts: alerts.slice(0, 30), activity })
}

let timer: number | null = null
function ensureRunning() {
  if (timer !== null || typeof window === 'undefined') return
  timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') step()
  }, TICK_MS)
}

export const simulation = {
  get: () => state,
  subscribe(cb: () => void) {
    ensureRunning()
    listeners.add(cb)
    return () => listeners.delete(cb)
  },
  acknowledge(alertId: number) {
    commit({ alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)) })
  },
  resolve(alertId: number) {
    const a = state.alerts.find((x) => x.id === alertId)
    if (!a) return
    const terminals = state.terminals.map((t) => {
      if (t.id !== a.terminalId) return t
      const c = { ...t }
      heal(c)
      return c
    })
    commit({ terminals, alerts: state.alerts.filter((x) => x.id !== alertId) })
  },
  injectIncident() {
    const terminals = state.terminals.map((t) => ({ ...t }))
    const healthy = terminals.filter((t) => t.status === 'operational')
    if (!healthy.length) return
    const alert = raise(pick(healthy), rand() < 0.3 ? 'connectionLost' : pick(WARNING_INCIDENTS))
    commit({ terminals, alerts: [alert, ...state.alerts].slice(0, 30) })
  },
  setPaused(paused: boolean) {
    commit({ paused })
  },
}

export function useSimulation(): SimState {
  return useSyncExternalStore(simulation.subscribe, simulation.get, simulation.get)
}

export function fleetKpis(s: SimState) {
  const n = s.terminals.length
  const online = s.terminals.filter((t) => t.connectivity !== 'lost').length
  const operational = s.terminals.filter((t) => t.status === 'operational').length
  const avail = s.terminals.reduce((a, t) => a + t.availability, 0) / n
  const perMin = Math.round((s.activity.slice(-4).reduce((a, b) => a + b, 0) / 4) * (60_000 / TICK_MS) / 10)
  return {
    availability: Math.round(avail * 10) / 10,
    incidents: s.alerts.length,
    online,
    total: n,
    operational,
    eventsPerMin: perMin,
  }
}
