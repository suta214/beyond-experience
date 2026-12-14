import { lazy, useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../../animations/gsap'
import { scrollState } from '../../animations/scrollState'
import { trackVisibility } from '../../animations/triggers'
import { SceneSlot } from '../../components/three/SceneSlot'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { RevealText } from '../../components/ui/RevealText'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../i18n/context'
import { MonitoringConsole } from './MonitoringConsole'

const ControlRoomScene = lazy(() => import('../../scenes/ControlRoomScene/ControlRoomScene'))

export function ControlCenter() {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useReveal(root)

  useLayoutEffect(() => {
    let vis: ScrollTrigger | undefined
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pin.current!,
        pin: true,
        start: 'top top',
        end: '+=170%',
        onUpdate: (self) => {
          scrollState.progress.control = self.progress
        },
      })
      vis = trackVisibility(root.current!, 'control')
      if (!reduced) {
        // headline drifts away as we step into the room
        gsap.to('[data-control-copy]', {
          autoAlpha: 0,
          y: -40,
          ease: 'none',
          scrollTrigger: { trigger: pin.current!, start: 'top top', end: '+=90%', scrub: true },
        })
        gsap.from('[data-control-caption]', {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: pin.current!, start: 'top+=60% top', end: '+=40%', scrub: true },
        })
      }
    }, root)
    return () => {
      ctx.revert()
      vis?.kill()
    }
  }, [reduced])

  return (
    <section ref={root} id="control" aria-labelledby="control-title" className="relative">
      <div ref={pin} className="relative h-[100svh] overflow-hidden">
        <SceneSlot>
          <ControlRoomScene />
        </SceneSlot>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ivory/70 via-transparent to-ivory/40" />
        <div data-control-copy className="container-x pointer-events-none relative pt-28 lg:pt-36">
          <p className="eyebrow mb-5">{t.control.eyebrow}</p>
          <RevealText as="h2" id="control-title" text={t.control.title} className="display-lg max-w-3xl text-navy" data-reveal />
          <p className="lead mt-5 max-w-xl">{t.control.body}</p>
        </div>
        <div data-control-caption className="pointer-events-none absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white/80 px-5 py-2.5 shadow-[var(--shadow-soft)] backdrop-blur">
          <span className="size-1.5 rounded-full bg-copper animate-pulse-dot" aria-hidden />
          <span className="font-display text-xs font-semibold tracking-[0.16em] text-navy uppercase">{t.control.enter}</span>
          <DemoBadge label={t.meta.simulated} />
        </div>
      </div>

      <div className="container-x relative py-24 lg:py-32">
        <div className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-4" data-fade>{t.control.consoleEyebrow}</p>
            <h3 className="display-lg text-navy" data-fade>{t.control.consoleTitle}</h3>
          </div>
          <p className="lead lg:col-span-5" data-fade>{t.control.consoleBody}</p>
        </div>
        <div data-fade>
          <MonitoringConsole />
        </div>
      </div>
    </section>
  )
}

export default ControlCenter
