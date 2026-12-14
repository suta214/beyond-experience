import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../../animations/gsap'
import { scrollToTarget } from '../../animations/lenis'
import { Button } from '../../components/ui/Button'
import { Logo } from '../../components/ui/Logo'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { useI18n } from '../../i18n/context'
import { ContactModal } from './ContactModal'

/**
 * Ribbon paths that sweep in from both edges and all pass through the centre
 * of the stage (600, 200) — where the logo sits — before flowing out again.
 */
const PATHS = [
  { d: 'M-60 360 C 180 360, 380 140, 600 200 S 980 60, 1260 40', color: '#252044', w: 16 },
  { d: 'M-60 410 C 220 390, 420 230, 600 200 S 1000 140, 1260 120', color: '#D99450', w: 11 },
  { d: 'M1260 380 C 1020 380, 820 170, 600 200 S 220 70, -60 60', color: '#3A3560', w: 7 },
  { d: 'M1260 430 C 980 410, 790 250, 600 200 S 190 150, -60 160', color: '#EDB579', w: 6 },
]

export function Closing() {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [contactOpen, setContactOpen] = useState(false)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'center center', scrub: 1 },
      })
      tl.fromTo('[data-converge]', { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', ease: 'none', stagger: 0.08 })
        .from('[data-close-logo]', { scale: 0.85, autoAlpha: 0, filter: 'blur(8px)', ease: 'power2.out' }, 0.45)
        .from('[data-close-line]', { yPercent: 110, ease: 'power3.out', stagger: 0.1 }, 0.55)
        .from('[data-close-cta]', { y: 20, autoAlpha: 0 }, 0.75)
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} id="contact" aria-labelledby="close-title" className="relative overflow-hidden py-24 lg:py-32">
      <div className="relative h-[clamp(240px,40vh,420px)]">
        <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
          {PATHS.map((p, i) => (
            <path key={i} data-converge d={p.d} stroke={p.color} strokeWidth={p.w} strokeLinecap="round" fill="none" pathLength={1} opacity={i > 1 ? 0.75 : 0.95} />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div data-close-logo className="rounded-full bg-white px-8 py-5 shadow-[var(--shadow-lift)] ring-1 ring-line">
            <Logo height={52} />
          </div>
        </div>
      </div>

      <div className="container-x relative flex flex-col items-center text-center">
        <h2 id="close-title" className="display-xl mt-14 text-navy">
          <span className="reveal-line"><span data-close-line>{t.closing.line1}</span></span>
          <span className="reveal-line"><span data-close-line className="text-copper-ink">{t.closing.line2}</span></span>
        </h2>
        <div data-close-cta className="mt-12 flex flex-wrap justify-center gap-3">
          <Button onClick={() => scrollToTarget('solutions')}>{t.closing.discover}</Button>
          <Button variant="secondary" arrow={false} onClick={() => setContactOpen(true)} aria-haspopup="dialog">
            {t.closing.contact}
          </Button>
        </div>
      </div>
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </section>
  )
}

export default Closing
