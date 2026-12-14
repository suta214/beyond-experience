import { ChevronDown, MousePointer2 } from 'lucide-react'
import { lazy, useLayoutEffect, useRef } from 'react'
import { gsap } from '../../animations/gsap'
import { scrollToTarget } from '../../animations/lenis'
import { trackProgress, trackVisibility } from '../../animations/triggers'
import { SceneSlot } from '../../components/three/SceneSlot'
import { Button } from '../../components/ui/Button'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { useI18n } from '../../i18n/context'

const HeroScene = lazy(() => import('../../scenes/HeroScene/HeroScene'))

export function Hero({ ready }: { ready: boolean }) {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  // scroll bridges for the 3D scene
  useLayoutEffect(() => {
    const el = root.current!
    const a = trackVisibility(el, 'hero')
    const b = trackProgress(el, 'hero', 'top top', 'bottom top')
    return () => {
      a.kill()
      b.kill()
    }
  }, [])

  // entrance once the intro has lifted
  useLayoutEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      if (!ready) {
        gsap.set('[data-hero-in]', { autoAlpha: 0 })
        return
      }
      if (reduced) {
        gsap.set('[data-hero-in]', { autoAlpha: 1 })
        return
      }
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.set('[data-hero-in]', { autoAlpha: 1 })
        .from('[data-hero-title] .reveal-line > span', { yPercent: 115, duration: 1.4, stagger: 0.12 })
        .from('[data-hero-fade]', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.35)
      // parallax out on scroll
      gsap.to('[data-hero-copy]', {
        yPercent: -18,
        autoAlpha: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [ready, reduced])

  return (
    <section ref={root} id="home" aria-labelledby="hero-title" className="relative h-[100svh] min-h-[640px] overflow-hidden">
      {/* 3D viewport — full bleed; the camera lens-shifts the model to the right (desktop) or down (mobile) */}
      <div className="absolute inset-0">
        <SceneSlot>
          <HeroScene />
        </SceneSlot>
      </div>

      <div data-hero-copy className="container-x pointer-events-none relative flex h-full flex-col justify-start pt-28 lg:justify-center lg:pt-0">
        <div data-hero-in className="pointer-events-auto max-w-3xl">
          <p data-hero-fade className="eyebrow mb-6">{t.hero.eyebrow}</p>
          <h1 id="hero-title" data-hero-title className="display-xl text-navy">
            <span className="reveal-line"><span>{t.hero.line1}</span></span>
            <span className="reveal-line"><span className="bg-gradient-to-r from-copper-ink via-copper to-copper-light bg-clip-text text-transparent">{t.hero.line2}</span></span>
          </h1>
          <p data-hero-fade className="lead mt-6 max-w-lg">{t.hero.subtitle}</p>
          <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3">
            <Button onClick={() => scrollToTarget('technology')}>{t.hero.ctaPrimary}</Button>
            <Button variant="secondary" arrow={false} onClick={() => scrollToTarget('ecosystem')}>
              {t.hero.ctaSecondary}
            </Button>
          </div>
          <div data-hero-fade className="mt-8 hidden items-center gap-4 text-xs text-ink-soft lg:flex">
            <DemoBadge label={t.meta.concept} />
            <span className="inline-flex items-center gap-1.5"><MousePointer2 className="size-3.5" aria-hidden /> {t.hero.dragHint}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToTarget('technology')}
        data-hero-in
        className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[0.7rem] font-semibold tracking-[0.2em] text-navy/55 uppercase transition hover:text-navy cursor-pointer"
      >
        {t.hero.scroll}
        <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" aria-hidden />
      </button>
      <p className="sr-only">{t.hero.modelNote}</p>
    </section>
  )
}

export default Hero
