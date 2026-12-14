import Lenis from 'lenis'
import { useEffect, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from '../../animations/gsap'
import { setLenis } from '../../animations/lenis'
import { bindPointer, scrollState } from '../../animations/scrollState'
import { useReducedMotion } from '../../hooks/useMediaQuery'

/**
 * Lenis smooth scrolling driven by the GSAP ticker, so ScrollTrigger and Lenis
 * share one clock (no double rAF, no jitter on pinned sections).
 * Disabled entirely when the user prefers reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()

  useEffect(() => {
    scrollState.reducedMotion = reduced
    bindPointer()
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      scrollState.page = max > 0 ? window.scrollY / max : 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    if (reduced) {
      ScrollTrigger.refresh()
      return () => window.removeEventListener('scroll', onScroll)
    }

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, autoRaf: false, anchors: false })
    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()

    return () => {
      window.removeEventListener('scroll', onScroll)
      gsap.ticker.remove(tick)
      lenis.destroy()
      setLenis(null)
    }
  }, [reduced])

  return <>{children}</>
}
