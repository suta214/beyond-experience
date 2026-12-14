import { FlaskConical } from 'lucide-react'

/** Small, persistent label used wherever simulated data or concepts appear. */
export function DemoBadge({ label, className = '', tone = 'light' }: { label: string; className?: string; tone?: 'light' | 'dark' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] ${
        tone === 'light' ? 'bg-copper/12 text-copper-ink ring-1 ring-copper/30' : 'bg-white/10 text-copper-light ring-1 ring-copper-light/30'
      } ${className}`}
    >
      <FlaskConical className="size-3" aria-hidden strokeWidth={2.4} />
      {label}
    </span>
  )
}
