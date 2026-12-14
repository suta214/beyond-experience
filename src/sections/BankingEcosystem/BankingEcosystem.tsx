import { Radio, Wifi, WifiOff } from 'lucide-react'
import { lazy, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { trackProgress, trackVisibility } from '../../animations/triggers'
import { SceneSlot } from '../../components/three/SceneSlot'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { RevealText } from '../../components/ui/RevealText'
import { StatusDot, StatusPill } from '../../components/ui/StatusPill'
import layout from '../../data/city-layout.json'
import { useSimulation } from '../../data/simulation'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../i18n/context'
import { pct, timeAgo } from '../../utils/format'

const BankingCityScene = lazy(() => import('../../scenes/BankingCityScene/BankingCityScene'))
const CITY_IDS = layout.atms.map((a) => a.id)

export function BankingEcosystem() {
  const { t, lang } = useI18n()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const sim = useSimulation()
  useReveal(root)

  useLayoutEffect(() => {
    const a = trackVisibility(stage.current!, 'city')
    const b = trackProgress(stage.current!, 'city', 'top bottom', 'bottom top')
    return () => {
      a.kill()
      b.kill()
    }
  }, [])

  const terminals = useMemo(() => sim.terminals.filter((x) => CITY_IDS.includes(x.id)), [sim])
  const sel = terminals.find((x) => x.id === selected) ?? null
  const ConnIcon = sel?.connectivity === 'lost' ? WifiOff : Wifi

  return (
    <section ref={root} id="ecosystem" aria-labelledby="eco-title" className="relative py-24 lg:py-32">
      <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow mb-5" data-fade>{t.ecosystem.eyebrow}</p>
          <RevealText as="h2" id="eco-title" text={t.ecosystem.title} className="display-lg text-navy" data-reveal />
        </div>
        <div className="lg:col-span-5" data-fade>
          <p className="lead">{t.ecosystem.body}</p>
        </div>
      </div>

      <div className="relative mt-12">
        <div ref={stage} className="relative h-[62svh] min-h-[420px] overflow-hidden border-y border-line lg:h-[82svh] lg:min-h-[560px]">
          <SceneSlot>
            <BankingCityScene selected={selected} onSelect={setSelected} labelRef={label} />
          </SceneSlot>

          {/* projected label above the selected terminal */}
          <div ref={label} aria-hidden className="pointer-events-none absolute top-0 left-0 rounded-full bg-navy px-3 py-1 font-display text-xs font-medium text-ivory opacity-0 shadow-[var(--shadow-soft)] transition-opacity">
            {selected}
          </div>

          <div className="container-x pointer-events-none absolute inset-x-0 top-0 py-4 sm:py-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <DemoBadge label={t.meta.simulated} className="pointer-events-auto bg-white/80" />
              <div className="pointer-events-auto hidden items-center gap-4 rounded-full bg-white/80 px-4 py-2 text-xs text-ink-soft backdrop-blur sm:flex" aria-label={t.ecosystem.legend}>
                {(['operational', 'warning', 'offline'] as const).map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5"><StatusDot status={s} /> {t.status[s]}</span>
                ))}
                <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-copper" aria-hidden /> {t.ecosystem.flows}</span>
                <span className="inline-flex items-center gap-1.5"><Radio className="size-3 text-copper-ink" aria-hidden /> {t.ecosystem.hub}</span>
              </div>
            </div>
          </div>
        </div>

        {/* below the map on small screens, floating over it on large screens */}
        <div className="container-x pointer-events-none mt-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:py-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              {/* keyboard-accessible terminal list (also the mobile alternative to tapping the map) */}
              <div className="pointer-events-auto rounded-2xl bg-white/85 p-2 shadow-[var(--shadow-soft)] backdrop-blur">
                <p className="px-2 pt-1 pb-2 text-[0.68rem] font-semibold tracking-[0.14em] text-ink-soft uppercase">{t.ecosystem.listLabel}</p>
                <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                  {terminals.map((term) => (
                    <li key={term.id}>
                      <button
                        type="button"
                        aria-pressed={selected === term.id}
                        onClick={() => setSelected(selected === term.id ? null : term.id)}
                        className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left font-display text-xs font-medium transition cursor-pointer ${
                          selected === term.id ? 'bg-navy text-ivory' : 'text-navy hover:bg-navy/5'
                        }`}
                      >
                        <StatusDot status={term.status} />
                        {term.id.replace('DEMO-', '')}
                        <span className="sr-only">{t.status[term.status]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pointer-events-auto w-full rounded-2xl bg-white/90 p-5 shadow-[var(--shadow-lift)] backdrop-blur lg:w-[22rem]" aria-live="polite">
                <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-ink-soft uppercase">{t.ecosystem.panelTitle}</p>
                {sel ? (
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <div className="col-span-2 flex items-center justify-between">
                      <dt className="sr-only">{t.ecosystem.fields.id}</dt>
                      <dd className="font-display text-lg font-medium text-navy">{sel.id}</dd>
                      <StatusPill status={sel.status} />
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">{t.ecosystem.fields.connectivity}</dt>
                      <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-navy"><ConnIcon className="size-3.5" aria-hidden /> {t.connectivity[sel.connectivity]}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">{t.ecosystem.fields.availability}</dt>
                      <dd className="mt-0.5 font-medium text-navy tabular">{pct(sel.availability, lang)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">{t.ecosystem.fields.cash}</dt>
                      <dd className="mt-1 flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-navy/10"><span className={`block h-full ${sel.cash < 15 ? 'bg-status-warn' : 'bg-copper'}`} style={{ width: `${sel.cash}%` }} /></span>
                        <span className="text-xs tabular text-navy">{sel.cash}%</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">{t.ecosystem.fields.lastEvent}</dt>
                      <dd className="mt-0.5 text-xs text-navy">{t.incidents[sel.lastEvent]} · {timeAgo(sel.lastEventAt, t.control)}</dd>
                    </div>
                    <div className="col-span-2 border-t border-line pt-3">
                      <dt className="text-xs text-ink-soft">{t.ecosystem.fields.incident}</dt>
                      <dd className={`mt-0.5 font-medium ${sel.incident ? 'text-status-warn' : 'text-navy'}`}>{sel.incident ? t.incidents[sel.incident] : t.ecosystem.noIncident}</dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-3 text-sm text-ink-soft">{t.ecosystem.selectPrompt}</p>
                )}
              </div>
            </div>
        </div>
      </div>
    </section>
  )
}

export default BankingEcosystem
