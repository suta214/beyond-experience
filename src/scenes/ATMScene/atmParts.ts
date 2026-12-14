import * as THREE from 'three'

import type { PartKey } from './partKeys'
export { PART_KEYS, HOTSPOT_PARTS, type PartKey } from './partKeys'

export interface ATMPart {
  key: PartKey
  obj: THREE.Object3D
  base: THREE.Vector3
  explode: THREE.Vector3
  mats: THREE.MeshStandardMaterial[]
  baseEmissive: THREE.Color[]
  baseEmissiveIntensity: number[]
  /** local-space centre used to anchor hotspots */
  center: THREE.Vector3
}

export interface ATMHandle {
  root: THREE.Object3D
  parts: Partial<Record<PartKey, ATMPart>>
}

const COPPER = new THREE.Color('#D99450')

export function setExplode(p: ATMPart | undefined, amount: number) {
  if (!p) return
  p.obj.position.copy(p.base).addScaledVector(p.explode, amount)
}

export function setOpacity(p: ATMPart | undefined, opacity: number) {
  if (!p) return
  const transparent = opacity < 0.999
  for (const m of p.mats) {
    if (m.userData.alwaysTransparent) continue
    if (m.transparent !== transparent) {
      m.transparent = transparent
      m.needsUpdate = true
    }
    m.opacity = opacity
    m.depthWrite = !transparent
  }
  p.obj.visible = opacity > 0.01
}

/** Adds a warm copper emissive glow on top of the part's own emissive. */
export function setHighlight(p: ATMPart | undefined, h: number) {
  if (!p) return
  p.mats.forEach((m, i) => {
    if (m.userData.isScreen) {
      m.emissiveIntensity = 1 + h * 0.6
      return
    }
    m.emissive.copy(p.baseEmissive[i]).lerp(COPPER, Math.min(1, h))
    m.emissiveIntensity = Math.max(p.baseEmissiveIntensity[i], h * 0.55)
  })
}
