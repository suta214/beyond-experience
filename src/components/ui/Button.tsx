import { ArrowRight } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'light'

const base =
  'group relative inline-flex items-center justify-center gap-3 rounded-full font-display text-[0.95rem] font-medium tracking-tight transition-[background-color,color,box-shadow,transform] duration-500 ease-[var(--ease-premium)] focus-visible:outline-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer'

const variants: Record<Variant, string> = {
  primary:
    'bg-navy text-ivory px-7 py-4 shadow-[var(--shadow-lift)] hover:bg-navy-deep hover:-translate-y-0.5',
  secondary:
    'bg-white/70 text-navy px-7 py-4 border border-line backdrop-blur hover:bg-white hover:border-copper/60 hover:-translate-y-0.5',
  ghost: 'text-navy px-2 py-2 hover:text-copper-ink',
  light: 'bg-ivory text-navy px-7 py-4 hover:bg-white hover:-translate-y-0.5',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  arrow?: boolean
  children: ReactNode
}

export function Button({ variant = 'primary', arrow = true, className = '', children, ...rest }: Props) {
  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest}>
      <span>{children}</span>
      {arrow && (
        <span
          aria-hidden
          className={`grid size-7 place-items-center rounded-full transition-transform duration-500 ease-[var(--ease-premium)] group-hover:translate-x-1 ${
            variant === 'primary' ? 'bg-copper text-navy-deep' : 'bg-navy/5 text-navy'
          }`}
        >
          <ArrowRight className="size-3.5" strokeWidth={2.2} />
        </span>
      )}
    </button>
  )
}
