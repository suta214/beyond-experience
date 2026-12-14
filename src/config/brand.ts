/** Brand tokens. Keep in sync with styles/global.css and blender/bx_common.py. */
export const brand = {
  navy: '#252044',
  navyDeep: '#17142C',
  navySoft: '#3A3560',
  copper: '#D99450',
  copperLight: '#EDB579',
  copperInk: '#9A5B22',
  ivory: '#FAF9F6',
  mist: '#EDEDF2',
  white: '#FFFFFF',
  status: {
    operational: '#3F8F6B',
    warning: '#C7791F',
    offline: '#B8433B',
  },
} as const

export const fonts = {
  display: "'Space Grotesk Variable', 'Space Grotesk', system-ui, sans-serif",
  sans: "'Inter Variable', 'Inter', system-ui, sans-serif",
}

/**
 * Brand name and logo come from environment variables so the repository stays
 * neutral: defaults live in .env, the real values in .env.local (not committed).
 */
export const BRAND_NAME: string = import.meta.env.VITE_BRAND_NAME || 'Beyond'

/** Logo path under public/. The logo is never recoloured or redrawn. */
export const LOGO_SRC: string = import.meta.env.VITE_BRAND_LOGO || '/branding/logo.webp'
