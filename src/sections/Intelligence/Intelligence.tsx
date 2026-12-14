import { Sparkles } from 'lucide-react'
import { lazy, useLayoutEffect, useRef, useState } from 'react'
import { trackProgress, trackVisibility } from '../../animations/triggers'
import { SceneSlot } from '../../components/three/SceneSlot'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { RevealText } from '../../components/ui/RevealText'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../i18n/context'

const AIScene = lazy(() => import('../../scenes/AIScene/AIScene'))

export function Intelligence() {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  useReveal(root)

  useLayoutEffect(() => {
    const a = trackVisibility(stage.current!, 'ai')
    const b = trackProgress(stage.current!, 'ai', 'top bottom', 'bottom top')
    return () => {
      a.kill()
      b.kill()
    }
  }, [])

  const uc = t.ai.useCases[active]
  return (
    <section ref={root} id="intelligence" aria-labelledby="ai-title" className="relative py-24 lg:py-32">
      <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow mb-5" data-fade>{t.ai.eyebrow}</p>
          <RevealText as="h2" id="ai-title" text={t.ai.title} className="display-lg text-navy" data-reveal />
        </div>
        <div className="lg:col-span-5" data-fade>
          <p className="lead">{t.ai.body}</p>
        </div>
      </div>

      <div className="mt-12">
        <div ref={stage} className="relative h-[84svh] min-h-[600px] overflow-hidden border-y border-line">
          <SceneSlot>
            <AIScene active={active} onSelect={setActive} labels={t.ai.useCases.map((u) => u.title)} />
          </SceneSlot>
          <div className="container-x pointer-events-none absolute inset-0 flex flex-col justify-between py-4 sm:py-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="pointer-events-auto max-w-md rounded-2xl bg-white/85 px-4 py-3 text-xs leading-relaxed text-ink-soft backdrop-blur" role="note">
                <strong className="font-semibold text-copper-ink">{t.ai.proposed}.</strong> {t.ai.disclaimer}
              </p>
              <p className="hidden rounded-full bg-white/70 px-3 py-1.5 text-xs text-ink-soft backdrop-blur md:block">{t.ai.hint}</p>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <ul className="pointer-events-auto grid grid-cols-2 gap-1 rounded-2xl bg-white/85 p-2 backdrop-blur sm:grid-cols-3" role="tablist" aria-label={t.ai.eyebrow}>
                {t.ai.useCases.map((u, i) => (
                  <li key={u.key} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active === i}
                      aria-controls="ai-panel"
                      onClick={() => setActive(i)}
                      className={`w-full rounded-xl px-3 py-2 text-left font-display text-xs font-medium transition cursor-pointer ${
                        active === i ? 'bg-navy text-ivory' : 'text-navy hover:bg-navy/5'
                      }`}
                    >
                      {u.title}
                    </button>
                  </li>
                ))}
              </ul>
              <div id="ai-panel" role="tabpanel" className="pointer-events-auto w-full rounded-2xl bg-white/90 p-5 shadow-[var(--shadow-lift)] backdrop-blur lg:w-[23rem]">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-copper/15 text-copper-ink"><Sparkles className="size-4" aria-hidden /></span>
                  <DemoBadge label={t.ai.proposed} />
                </div>
                <div key={uc.key} className="animate-chapter-in">
                  <h3 className="mt-4 font-display text-xl font-medium text-navy">{uc.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{uc.body}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Intelligence
