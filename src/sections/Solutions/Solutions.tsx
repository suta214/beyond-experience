import { ArrowUpRight, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { RevealText } from '../../components/ui/RevealText'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../i18n/context'
import { SOLUTION_VISUALS } from './SolutionVisuals'

/**
 * Editorial index: a numbered list on the left drives a sticky visual stage on
 * the right (desktop). On mobile, rows expand in place with their visual.
 */
export function Solutions() {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  useReveal(root)
  const Visual = SOLUTION_VISUALS[active]
  const item = t.solutions.items[active]

  return (
    <section ref={root} id="solutions" aria-labelledby="sol-title" className="relative bg-white py-24 lg:py-36">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-5" data-fade>{t.solutions.eyebrow}</p>
            <RevealText as="h2" id="sol-title" text={t.solutions.title} className="display-lg text-navy" data-reveal />
          </div>
          <div className="flex lg:col-span-4 lg:justify-end" data-fade>
            <DemoBadge label={t.solutions.body} />
          </div>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <ol className="lg:col-span-7">
            {t.solutions.items.map((s, i) => {
              const open = active === i
              const V = SOLUTION_VISUALS[i]
              return (
                <li key={s.key} className="border-t border-line last:border-b" data-fade>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`sol-${s.key}`}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex w-full items-center gap-6 py-7 text-left cursor-pointer"
                  >
                    <span className={`font-display text-sm tabular transition-colors ${open ? 'text-copper-ink' : 'text-navy/35'}`}>0{i + 1}</span>
                    <span className={`flex-1 font-display text-[clamp(1.5rem,3vw,2.6rem)] leading-tight font-medium tracking-tight transition-[color,transform] duration-500 ease-[var(--ease-premium)] ${open ? 'translate-x-2 text-navy' : 'text-navy/45 group-hover:text-navy/80'}`}>
                      {s.title}
                    </span>
                    <span className={`grid size-10 shrink-0 place-items-center rounded-full transition-all duration-500 ${open ? 'rotate-45 bg-copper text-navy-deep' : 'bg-mist text-navy'}`} aria-hidden>
                      <Plus className="size-4" />
                    </span>
                  </button>
                  <div id={`sol-${s.key}`} hidden={!open} className="pb-8 pl-12">
                    <p className="max-w-lg text-[1.02rem] leading-relaxed text-ink-soft">{s.body}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.points.map((p) => (
                        <li key={p} className="rounded-full bg-mist px-3.5 py-1.5 text-xs font-medium text-navy">{p}</li>
                      ))}
                    </ul>
                    <div className="mt-6 aspect-[4/3] max-w-sm rounded-3xl bg-ivory p-6 ring-1 ring-line lg:hidden">
                      <V />
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ivory p-10 ring-1 ring-line">
                <div key={active} className="animate-chapter-in h-full">
                  <Visual />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-ivory to-transparent px-8 pt-10 pb-6">
                  <p className="font-display text-sm font-medium text-navy">{item.title}</p>
                  <ArrowUpRight className="size-4 text-copper-ink" aria-hidden />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Solutions
