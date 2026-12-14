import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'

/**
 * Off-axis projection ("lens shift"): moves the subject within a full-bleed
 * view without changing perspective, so nothing is clipped at a box edge.
 * Fractions are of the view size; positive x moves the subject right,
 * positive y moves it down.
 */
export function useLensShift(desktop: [number, number], mobile: [number, number]) {
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera
    const { width, height } = state.size
    if (!width || !height) return
    const [fx, fy] = width < 1024 ? mobile : desktop
    const ox = -fx * width
    const oy = -fy * height
    const v = cam.view
    if (!v || v.offsetX !== ox || v.offsetY !== oy || v.fullWidth !== width || v.fullHeight !== height) {
      cam.setViewOffset(width, height, ox, oy, width, height)
    }
  })
}
