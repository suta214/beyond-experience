let cached: boolean | null = null

/** Detects WebGL2/WebGL support once. Append ?nowebgl to the URL to test the fallback. */
export function hasWebGL(): boolean {
  if (cached !== null) return cached
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).has('nowebgl')) return (cached = false)
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    cached = !!gl
    const lose = (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')
    lose?.loseContext()
  } catch {
    cached = false
  }
  return cached
}

/** Rough device tier used to scale rendering cost. */
export function deviceTier(): 'low' | 'mid' | 'high' {
  if (typeof navigator === 'undefined') return 'mid'
  const cores = navigator.hardwareConcurrency ?? 4
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4
  const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
  if (mobile || cores <= 4 || mem <= 2) return 'low'
  if (cores >= 8 && mem >= 8) return 'high'
  return 'mid'
}
