import { Menu, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getLenis, scrollToTarget } from '../../animations/lenis'
import { NAV_ITEMS } from '../../config/sections'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useI18n } from '../../i18n/context'
import { DemoBadge } from '../ui/DemoBadge'
import { Logo } from '../ui/Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ScrollProgress } from './ScrollProgress'
import { BRAND_NAME } from '../../config/brand'

const ALL_SECTIONS = ['home', 'technology', 'ecosystem', 'control', 'intelligence', 'solutions', 'about', 'contact'] as const

export function Navbar() {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useActiveSection(ALL_SECTIONS)
  const activeKey = useMemo(
    () => NAV_ITEMS.find((n) => (n.sections as readonly string[]).includes(active))?.key ?? 'home',
    [active],
  )
  const menuBtn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: lock scroll, close on Escape, move focus into the panel.
  useEffect(() => {
    if (!open) return
    const lenis = getLenis()
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('a,button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // wait one frame so the scroll lock is released before scrolling
    requestAnimationFrame(() => scrollToTarget(id))
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        scrolled || open ? 'bg-ivory/80 shadow-[0_1px_0_rgb(37_32_68/0.06)] backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-ivory"
      >
        {t.meta.skipToContent}
      </a>
      <nav aria-label={t.nav.primary} className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <a href="#home" onClick={go('home')} className="flex items-center gap-3" aria-label={`${BRAND_NAME} — ${t.nav.home}`}>
          <Logo height={34} />
          <DemoBadge label={t.meta.concept} className="hidden xl:inline-flex" />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeKey === item.key
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={go(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group relative rounded-full px-4 py-2 font-display text-[0.92rem] font-medium transition-colors duration-300 ${
                    isActive ? 'text-navy' : 'text-navy/60 hover:text-navy'
                  }`}
                >
                  {t.nav[item.key]}
                  <span
                    aria-hidden
                    className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-copper transition-transform duration-500 ease-[var(--ease-premium)] ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <button
            ref={menuBtn}
            type="button"
            className="grid size-11 place-items-center rounded-full bg-navy text-ivory lg:hidden cursor-pointer"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      <ScrollProgress />

      <div
        id="mobile-menu"
        ref={panel}
        hidden={!open}
        className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-ivory lg:hidden"
      >
        <ul className="container-x flex flex-col gap-1 pt-8">
          {NAV_ITEMS.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={go(item.id)}
                aria-current={activeKey === item.key ? 'true' : undefined}
                className="flex items-baseline gap-4 border-b border-line py-5 font-display text-3xl font-medium text-navy"
              >
                <span className="text-xs tabular text-copper-ink">0{i + 1}</span>
                {t.nav[item.key]}
              </a>
            </li>
          ))}
        </ul>
        <div className="container-x mt-8 flex items-center justify-between pb-10">
          <LanguageSwitcher />
          <DemoBadge label={t.meta.concept} />
        </div>
      </div>
    </header>
  )
}
