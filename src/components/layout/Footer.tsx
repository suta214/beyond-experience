import { ArrowUp } from 'lucide-react'
import { scrollToTarget } from '../../animations/lenis'
import { NAV_ITEMS } from '../../config/sections'
import { useI18n } from '../../i18n/context'
import { LanguageSwitcher } from '../navigation/LanguageSwitcher'
import { Logo } from '../ui/Logo'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()
  return (
    <footer className="relative bg-navy-deep text-ivory">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="inline-flex rounded-2xl bg-ivory px-5 py-3">
            <Logo height={34} />
          </div>
          <p className="mt-6 max-w-sm font-display text-xl text-ivory/90">{t.footer.tagline}</p>
          <p className="mt-3 max-w-sm text-sm text-ivory/55">{t.footer.data}</p>
        </div>
        <nav aria-label={t.footer.explore} className="lg:col-span-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-copper-light uppercase">{t.footer.explore}</p>
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToTarget(n.id)
                  }}
                  className="text-sm text-ivory/75 transition hover:text-copper-light"
                >
                  {t.nav[n.key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col items-start gap-6 lg:col-span-3 lg:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-copper-light uppercase lg:text-right">{t.footer.language}</p>
            <LanguageSwitcher tone="light" />
          </div>
          <button type="button" onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/15 cursor-pointer">
            <ArrowUp className="size-4" aria-hidden /> {t.footer.backToTop}
          </button>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-x py-6 text-xs text-ivory/50">
          © {year} {t.footer.rights}
        </p>
      </div>
    </footer>
  )
}
