import { Activity, AlertTriangle, Check, CheckCheck, Pause, Play, ServerCrash, Wifi, Zap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { StatusDot, StatusPill } from '../../components/ui/StatusPill'
import { fleetKpis, simulation, useSimulation, type Status } from '../../data/simulation'
import { useI18n } from '../../i18n/context'
import { pct, timeAgo } from '../../utils/format'

type Filter = 'all' | Status

function Sparkline({ data }: { data: number[] }) {
  const w = 320
  const h = 80
  const max = 50
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - (v / max) * h] as const)
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-20 w-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#D99450" stopOpacity="0.35" />
          <stop offset="1" stopColor="#D99450" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w} ${h} L0 ${h} Z`} fill="url(#spark)" />
      <path d={line} fill="none" stroke="#D99450" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill="#252044" />
    </svg>
  )
}

export function MonitoringConsole() {
  const { t, lang } = useI18n()
  const sim = useSimulation()
  const k = fleetKpis(sim)
  const [filter, setFilter] = useState<Filter>('all')
  const rows = useMemo(() => (filter === 'all' ? sim.terminals : sim.terminals.filter((x) => x.status === filter)), [sim, filter])
  const counts = useMemo(() => {
    const c = { all: sim.terminals.length, operational: 0, warning: 0, offline: 0 }
    sim.terminals.forEach((x) => c[x.status]++)
    return c
  }, [sim])

  const kpis = [
    { icon: Activity, label: t.control.kpis.availability, value: pct(k.availability, lang) },
    { icon: AlertTriangle, label: t.control.kpis.incidents, value: String(k.incidents), warn: k.incidents > 0 },
    { icon: Wifi, label: t.control.kpis.online, value: `${k.online}/${k.total}` },
    { icon: Zap, label: t.control.kpis.activity, value: String(k.eventsPerMin) },
  ]

  return (
    <div className="overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-lift)] ring-1 ring-line">
      {/* toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-navy px-5 py-4 text-ivory sm:px-7">
        <div className="flex items-center gap-3">
          <span className={`size-2 rounded-full ${sim.paused ? 'bg-ivory/40' : 'bg-copper animate-pulse-dot'}`} aria-hidden />
          <h3 className="font-display text-lg font-medium">{t.control.consoleTitle}</h3>
          <DemoBadge label={t.meta.simulated} tone="dark" />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => simulation.setPaused(!sim.paused)}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/15 cursor-pointer"
          >
            {sim.paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
            {sim.paused ? t.control.resume : t.control.pause}
          </button>
          <button
            type="button"
            onClick={() => simulation.injectIncident()}
            className="inline-flex items-center gap-2 rounded-full bg-copper px-4 py-2 text-sm font-medium text-navy-deep hover:bg-copper-light cursor-pointer"
          >
            <ServerCrash className="size-3.5" aria-hidden /> {t.control.simulate}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <dl className="grid grid-cols-2 divide-line border-b border-line lg:grid-cols-4 lg:divide-x">
        {kpis.map(({ icon: Icon, label, value, warn }) => (
          <div key={label} className="flex flex-col gap-2 p-5 sm:p-6">
            <dt className="flex items-center gap-2 text-xs font-medium text-ink-soft"><Icon className="size-3.5 text-copper-ink" aria-hidden /> {label}</dt>
            <dd className={`font-display text-3xl font-medium tabular ${warn ? 'text-status-warn' : 'text-navy'}`} aria-live="polite">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid lg:grid-cols-12">
        {/* terminals */}
        <div className="border-line p-5 sm:p-6 lg:col-span-7 lg:border-r">
          <div role="group" aria-label={t.control.filters.label} className="mb-4 flex flex-wrap gap-2">
            {(['all', 'operational', 'warning', 'offline'] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  filter === f ? 'bg-navy text-ivory' : 'bg-mist text-navy hover:bg-line'
                }`}
              >
                {f !== 'all' && <StatusDot status={f} />}
                {t.control.filters[f]} <span className="tabular opacity-60">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="max-h-[22rem] overflow-auto rounded-2xl ring-1 ring-line" data-lenis-prevent>
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-ivory text-xs text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">{t.control.table.terminal}</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">{t.control.table.zone}</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">{t.control.table.status}</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">{t.control.table.availability}</th>
                  <th scope="col" className="hidden px-4 py-2.5 text-right font-medium sm:table-cell">{t.control.table.cash}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-line/70">
                    <th scope="row" className="px-3 py-2.5 font-display font-medium whitespace-nowrap text-navy sm:px-4"><span className="sm:hidden">{r.id.replace('DEMO-', '')}</span><span className="hidden sm:inline">{r.id}</span></th>
                    <td className="px-3 py-2.5 whitespace-nowrap text-ink-soft sm:px-4">{r.zone}</td>
                    <td className="px-4 py-2.5"><StatusPill status={r.status} /></td>
                    <td className="px-4 py-2.5 text-right tabular text-navy">{pct(r.availability, lang)}</td>
                    <td className="hidden px-4 py-2.5 text-right tabular text-navy sm:table-cell">{r.cash}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-sm font-medium text-navy">{t.control.network}</p>
              <p className="text-xs text-ink-soft">{t.control.networkHint}</p>
            </div>
            <Sparkline data={sim.activity} />
          </div>
        </div>

        {/* alerts */}
        <div className="p-5 sm:p-6 lg:col-span-5">
          <p className="mb-4 flex items-center justify-between font-display text-sm font-medium text-navy">
            {t.control.alerts}
            <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs tabular">{sim.alerts.length}</span>
          </p>
          <ul className="flex max-h-[30rem] flex-col gap-2 overflow-auto pr-1" aria-live="polite" data-lenis-prevent>
            {sim.alerts.length === 0 && (
              <li className="rounded-2xl bg-status-ok/10 p-4 text-sm text-status-ok">{t.control.noAlerts}</li>
            )}
            {sim.alerts.map((a) => (
              <li key={a.id} className={`rounded-2xl p-4 ring-1 transition ${a.acknowledged ? 'bg-ivory ring-line' : 'bg-white ring-line shadow-[var(--shadow-soft)]'}`}>
                <div className="flex items-start gap-3">
                  <span className={`mt-1 h-8 w-1 shrink-0 rounded-full ${a.severity === 'offline' ? 'bg-status-off' : 'bg-status-warn'}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline justify-between gap-x-2 font-display text-sm font-medium text-navy">
                      {t.incidents[a.incident]}
                      <span className="text-xs font-normal text-ink-soft">{timeAgo(a.at, t.control)}</span>
                    </p>
                    <p className="text-xs text-ink-soft">{a.terminalId}</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={a.acknowledged}
                        onClick={() => simulation.acknowledge(a.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-xs font-semibold text-navy hover:bg-line disabled:cursor-default disabled:opacity-60 cursor-pointer"
                      >
                        <Check className="size-3" aria-hidden /> {a.acknowledged ? t.control.acknowledged : t.control.acknowledge}
                      </button>
                      <button
                        type="button"
                        onClick={() => simulation.resolve(a.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-ivory hover:bg-navy-deep cursor-pointer"
                      >
                        <CheckCheck className="size-3" aria-hidden /> {t.control.resolve}
                        <span className="sr-only">{a.terminalId}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-line bg-ivory px-6 py-3 text-xs text-ink-soft">{t.control.disclaimer}</p>
    </div>
  )
}
