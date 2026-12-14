import { Eye, ShieldCheck, Sparkle } from 'lucide-react'
import { useRef } from 'react'
import { RevealText } from '../../components/ui/RevealText'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../i18n/context'

const ICONS = [Eye, ShieldCheck, Sparkle]

export function About() {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  useReveal(root)
  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative py-24 lg:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow mb-5" data-fade>{t.about.eyebrow}</p>
          <RevealText as="h2" id="about-title" text={t.about.title} className="display-lg text-navy" data-reveal />
          <p className="lead mt-8 max-w-xl" data-fade>{t.about.body}</p>
          <ul className="mt-12 grid gap-6 sm:grid-cols-3">
            {t.about.pillars.map((p, i) => {
              const Icon = ICONS[i]
              return (
                <li key={p.title} className="border-t border-line pt-5" data-fade={String(i * 0.08)}>
                  <Icon className="size-5 text-copper-ink" aria-hidden />
                  <h3 className="mt-4 font-display text-lg font-medium text-navy">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{p.body}</p>
                </li>
              )
            })}
          </ul>
        </div>
        <aside className="lg:col-span-5 lg:pt-24" data-fade>
          <div className="relative overflow-hidden rounded-[2rem] bg-navy p-8 text-ivory sm:p-10">
            <svg viewBox="0 0 400 200" aria-hidden className="pointer-events-none absolute -right-10 -bottom-6 w-[120%] opacity-40">
              <path d="M-10 190 C 100 80, 240 40, 420 90" stroke="#3A3560" strokeWidth="16" fill="none" strokeLinecap="round" />
              <path d="M0 215 C 120 130, 260 100, 410 125" stroke="#D99450" strokeWidth="9" fill="none" strokeLinecap="round" />
            </svg>
            <p className="relative font-display text-xs font-semibold tracking-[0.18em] text-copper-light uppercase">{t.meta.concept}</p>
            <h3 className="relative mt-4 font-display text-2xl font-medium">{t.about.conceptTitle}</h3>
            <p className="relative mt-4 text-[0.98rem] leading-relaxed text-ivory/75">{t.about.conceptBody}</p>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default About
