import type { Dictionary } from '../i18n/en'

export function timeAgo(at: number, t: Dictionary['control'], now = Date.now()) {
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 5) return t.justNow
  const v = s < 60 ? `${s} ${t.seconds}` : `${Math.round(s / 60)} ${t.minutes}`
  return t.ago.replace('{t}', v)
}

export const pct = (v: number, lang: string) =>
  new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(v) + ' %'
