import { ScrollTrigger } from './gsap'
import { scrollState, type SceneKey } from './scrollState'

/** Marks a scene as visible while its trigger element is within (or near) the viewport. */
export function trackVisibility(trigger: Element, key: SceneKey, margin = '25%') {
  return ScrollTrigger.create({
    trigger,
    start: `top bottom+=${margin}`,
    end: `bottom top-=${margin}`,
    onToggle: (self) => {
      scrollState.visible[key] = self.isActive
    },
  })
}

/** Writes a 0..1 progress for `key` between start and end. */
export function trackProgress(trigger: Element, key: SceneKey, start = 'top bottom', end = 'bottom top') {
  return ScrollTrigger.create({
    trigger,
    start,
    end,
    onUpdate: (self) => {
      scrollState.progress[key] = self.progress
    },
  })
}
