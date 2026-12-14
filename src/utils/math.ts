export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => t * t * (3 - 2 * t)
/** Eased 0..1 progress of `p` across [a, b]. */
export const seg = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)))
/** 0 → 1 → 0 bump across [a, b]. */
export const bell = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a))
  return Math.sin(t * Math.PI)
}

export type Vec3 = [number, number, number]
export interface Key<T> {
  at: number
  v: T
}

/** Piecewise interpolation of numbers or Vec3 keyframes with smoothstep easing. */
export function sampleKeys(keys: Key<number>[], p: number): number
export function sampleKeys(keys: Key<Vec3>[], p: number): Vec3
export function sampleKeys(keys: Key<number | Vec3>[], p: number): number | Vec3 {
  if (p <= keys[0].at) return keys[0].v
  for (let i = 1; i < keys.length; i++) {
    const k0 = keys[i - 1]
    const k1 = keys[i]
    if (p <= k1.at) {
      const t = smooth((p - k0.at) / (k1.at - k0.at))
      if (typeof k0.v === 'number') return lerp(k0.v, k1.v as number, t)
      const a = k0.v
      const b = k1.v as Vec3
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
    }
  }
  return keys[keys.length - 1].v
}

/** Frame-rate independent damping toward a target. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt))
