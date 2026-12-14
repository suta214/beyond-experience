import type Lenis from 'lenis'

/** Module-level handle so any component can scroll without prop drilling. */
let instance: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  instance = l
  // exposed for automated visual QA / debugging (read-only use)
  ;(window as Window & { __bxLenis?: Lenis | null }).__bxLenis = l
}
export const getLenis = () => instance

/** Smoothly scroll to an anchor id (or 0 for top). Falls back to native scrolling. */
export function scrollToTarget(target: string | number, opts: { immediate?: boolean } = {}) {
  const el = typeof target === 'string' ? document.getElementById(target.replace('#', '')) : null
  if (instance) {
    instance.scrollTo(typeof target === 'number' ? target : (el ?? 0), {
      offset: 0,
      duration: opts.immediate ? 0 : 1.6,
      immediate: opts.immediate,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    })
    return
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: opts.immediate ? 'auto' : 'smooth' })
  else el?.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' })
}
