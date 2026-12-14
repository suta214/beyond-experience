import { useI18n, type Lang } from '../../i18n/context'

export function LanguageSwitcher({ className = '', tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const { lang, setLang, t } = useI18n()
  const opts: Lang[] = ['fr', 'en']
  return (
    <div
      role="group"
      aria-label={t.footer.language}
      className={`relative inline-flex items-center rounded-full p-1 text-xs font-semibold tracking-[0.12em] ${
        tone === 'dark' ? 'bg-navy/5 ring-1 ring-navy/10' : 'bg-white/10 ring-1 ring-white/20'
      } ${className}`}
    >
      {opts.map((o) => {
        const active = lang === o
        return (
          <button
            key={o}
            type="button"
            lang={o}
            aria-pressed={active}
            aria-label={o === 'fr' ? 'Français' : 'English'}
            onClick={() => setLang(o)}
            className={`relative z-10 rounded-full px-3 py-1.5 uppercase transition-colors duration-300 cursor-pointer ${
              active
                ? tone === 'dark'
                  ? 'bg-navy text-ivory'
                  : 'bg-ivory text-navy'
                : tone === 'dark'
                  ? 'text-navy/60 hover:text-navy'
                  : 'text-ivory/70 hover:text-ivory'
            }`}
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}
