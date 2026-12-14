/**
 * Mutable, render-free bridge between DOM scroll (GSAP ScrollTrigger) and the
 * WebGL scenes. ScrollTriggers write; useFrame loops read. No React state is
 * involved, so scrolling never triggers React re-renders.
 */
export type SceneKey = 'hero' | 'story' | 'city' | 'control' | 'ai' | 'closing'

export const scrollState = {
  /** 0..1 progress of each scroll-driven section */
  progress: { hero: 0, story: 0, city: 0, control: 0, ai: 0, closing: 0 } as Record<SceneKey, number>,
  /** whether each scene is near the viewport — scenes skip work when false */
  visible: { hero: true, story: false, city: false, control: false, ai: false, closing: false } as Record<SceneKey, boolean>,
  /** normalised pointer (-1..1), smoothed by consumers */
  pointer: { x: 0, y: 0 },
  /** global page progress 0..1 */
  page: 0,
  reducedMotion: false,
  /** set when the intro curtain has lifted (hero entrance starts) */
  introDone: false,
}

let pointerBound = false
export function bindPointer() {
  if (pointerBound) return
  pointerBound = true
  window.addEventListener(
    'pointermove',
    (e) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}
