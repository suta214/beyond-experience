import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../../animations/gsap'
import { getLenis } from '../../animations/lenis'
import { Logo } from '../../components/ui/Logo'
import { Ribbons } from '../../components/ui/Ribbons'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { useI18n } from '../../i18n/context'

/**
 * Short cinematic opener (~2.6 s): the navy and copper ribbons draw themselves,
 * the logo settles in, then the curtain lifts onto the hero.
 * Skippable (button or Escape). Reduced motion: a 0.3 s fade.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const [gone, setGone] = useState(false)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    getLenis()?.stop()
    const finish = () => {
      getLenis()?.start()
      setGone(true)
      onDone()
    }
    const ctx = gsap.context(() => {
      const t1 = gsap.timeline({ onComplete: finish })
      if (reduced) {
        t1.to(el, { autoAlpha: 0, duration: 0.3, delay: 0.2 })
      } else {
        t1.fromTo('[data-ribbon]', { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: 1.1, ease: 'power2.inOut', stagger: 0.12 })
          .from('[data-intro-logo]', { autoAlpha: 0, y: 14, filter: 'blur(6px)', duration: 0.7, ease: 'power3.out' }, 0.55)
          .from('[data-intro-tag]', { autoAlpha: 0, y: 10, duration: 0.6 }, 0.85)
          .to('[data-intro-content]', { autoAlpha: 0, y: -24, duration: 0.5, ease: 'power2.in' }, 1.9)
          .to(el, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' }, 2.05)
      }
      tl.current = t1
    }, el)
    return () => {
      ctx.revert()
      getLenis()?.start()
    }
  }, [reduced, onDone])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && tl.current?.progress(1)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (gone) return null
  return (
    <div ref={root} className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-ivory" role="presentation">
      <div data-intro-content className="relative flex w-full max-w-3xl flex-col items-center px-6">
        <Ribbons className="w-[min(88vw,640px)]" />
        <div data-intro-logo className="-mt-10 sm:-mt-16">
          <Logo height={56} />
        </div>
        <p data-intro-tag className="mt-5 font-display text-sm tracking-[0.2em] text-navy/60 uppercase">
          {t.intro.tagline}
        </p>
      </div>
      <button
        type="button"
        onClick={() => tl.current?.progress(1)}
        className="absolute right-6 bottom-6 rounded-full px-4 py-2 font-display text-sm text-navy/60 ring-1 ring-navy/15 transition hover:text-navy hover:ring-navy/40 cursor-pointer"
      >
        {t.intro.skip}
      </button>
    </div>
  )
}
