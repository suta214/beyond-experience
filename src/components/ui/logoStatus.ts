import { useSyncExternalStore } from 'react'
import { LOGO_SRC } from '../../config/brand'

/**
 * Loads the original logo once and shares its state. If the file is missing,
 * empty or undecodable, components fall back to a neutral text wordmark —
 * the logo itself is never redrawn or recoloured.
 */
type Status = 'loading' | 'ok' | 'failed'
let status: Status = 'loading'
let image: HTMLImageElement | null = null
const listeners = new Set<() => void>()

function start() {
  if (image || typeof window === 'undefined') return
  image = new Image()
  image.decoding = 'async'
  image.onload = () => {
    status = image!.naturalWidth > 0 ? 'ok' : 'failed'
    listeners.forEach((l) => l())
  }
  image.onerror = () => {
    status = 'failed'
    listeners.forEach((l) => l())
  }
  image.src = LOGO_SRC
}

export function useLogoStatus(): Status {
  start()
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => status,
    () => 'loading',
  )
}

export const getLogoImage = () => (status === 'ok' ? image : null)
export const onLogoReady = (cb: () => void) => {
  start()
  if (status !== 'loading') return cb()
  const l = () => {
    listeners.delete(l)
    cb()
  }
  listeners.add(l)
}
