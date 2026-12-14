import { useLogoStatus } from './logoStatus'
import { BRAND_NAME, LOGO_SRC } from '../../config/brand'

interface LogoProps {
  className?: string
  /** height in px of the rendered logo */
  height?: number
  tone?: 'dark' | 'light'
}

/** The original brand logo, displayed at its native aspect ratio. */
export function Logo({ className = '', height = 36, tone = 'dark' }: LogoProps) {
  const status = useLogoStatus()
  if (status === 'ok') {
    return (
      <img
        src={LOGO_SRC}
        alt={BRAND_NAME}
        style={{ height, width: 'auto' }}
        className={`block select-none object-contain ${className}`}
        draggable={false}
      />
    )
  }
  // Neutral placeholder wordmark (plain text, not a logo recreation).
  return (
    <span
      role="img"
      aria-label={BRAND_NAME}
      style={{ fontSize: height * 0.56, lineHeight: `${height}px` }}
      className={`font-display font-semibold tracking-tight whitespace-nowrap ${
        tone === 'dark' ? 'text-navy' : 'text-ivory'
      } ${status === 'loading' ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500 ${className}`}
    >
      {BRAND_NAME}
    </span>
  )
}
