import type { PartKey } from './partKeys'

/**
 * DOM <-> WebGL bridge for the exploded-view hotspots. The DOM section
 * registers its hotspot buttons; the 3D scene positions them every frame by
 * projecting each part's centre, without React re-renders.
 */
export const hotspotEls = new Map<PartKey, HTMLElement>()
export const hotspotState = {
  /** part currently hovered / selected in the DOM */
  active: null as PartKey | null,
}
