import { useLayoutEffect, type RefObject } from 'react'
import { gsap } from '../animations/gsap'
import { useReducedMotion } from './useMediaQuery'

/**
 * Scroll-triggered entrance animations inside `ref`:
 *  - [data-reveal]  : masked line reveal of its `.reveal-line > span` children
 *  - [data-fade]    : soft rise + fade
 * All tweens and triggers are scoped to a gsap.context and reverted on unmount.
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || reduced) return
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el.querySelectorAll('.reveal-line > span'), {
          yPercent: 115,
          duration: 1.25,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })
      root.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 28,
          autoAlpha: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay: Number(el.dataset.fade || 0),
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [ref, reduced])
}
