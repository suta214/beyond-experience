import { CheckCircle2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { getLenis } from '../../animations/lenis'
import { Button } from '../../components/ui/Button'
import { DemoBadge } from '../../components/ui/DemoBadge'
import { useI18n } from '../../i18n/context'

/**
 * Demonstration contact form. Nothing is transmitted or stored: submission
 * only validates locally and shows a confirmation that clearly says so.
 */
export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const id = useId()

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      getLenis()?.stop()
    }
    if (!open && d.open) d.close()
    return () => {
      getLenis()?.start()
    }
  }, [open])

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const next: Record<string, string> = {}
    for (const k of ['name', 'email', 'message']) if (!String(data.get(k) ?? '').trim()) next[k] = t.contact.required
    const email = String(data.get('email') ?? '')
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t.contact.invalidEmail
    setErrors(next)
    if (Object.keys(next).length === 0) setSent(true)
  }

  const close = () => {
    onClose()
    setTimeout(() => {
      setSent(false)
      setErrors({})
    }, 300)
  }

  const field = (name: string, label: string, type = 'text', textarea = false) => (
    <div className={textarea ? 'sm:col-span-2' : ''}>
      <label htmlFor={`${id}-${name}`} className="mb-1.5 block text-xs font-semibold text-navy">
        {label}
      </label>
      {textarea ? (
        <textarea id={`${id}-${name}`} name={name} rows={4} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-${name}-err` : undefined} className="w-full rounded-2xl border border-line bg-ivory px-4 py-3 text-sm text-navy outline-none focus:border-copper" />
      ) : (
        <input id={`${id}-${name}`} name={name} type={type} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-${name}-err` : undefined} className="w-full rounded-full border border-line bg-ivory px-4 py-3 text-sm text-navy outline-none focus:border-copper" />
      )}
      {errors[name] && (
        <p id={`${id}-${name}-err`} className="mt-1 text-xs text-status-off">{errors[name]}</p>
      )}
    </div>
  )

  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(e) => e.target === dialog.current && close()}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[min(40rem,calc(100%-2rem))] rounded-[2rem] bg-white p-0 text-navy shadow-[var(--shadow-lift)] backdrop:bg-navy-deep/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-7 sm:p-9" data-lenis-prevent>
        <div className="flex items-start justify-between gap-4">
          <div>
            <DemoBadge label={t.meta.concept} />
            <h2 id={`${id}-title`} className="mt-3 font-display text-3xl font-medium">{sent ? t.contact.successTitle : t.contact.title}</h2>
          </div>
          <button type="button" onClick={close} aria-label={t.contact.close} className="grid size-10 place-items-center rounded-full bg-mist hover:bg-line cursor-pointer">
            <X className="size-4" />
          </button>
        </div>
        {sent ? (
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-mist p-5" role="status">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-status-ok" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-soft">{t.contact.successBody}</p>
          </div>
        ) : (
          <>
            <p className="mt-4 rounded-2xl bg-copper/10 p-4 text-xs leading-relaxed text-copper-ink">{t.contact.demoNotice}</p>
            <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
              {field('name', t.contact.name)}
              {field('organisation', t.contact.organisation)}
              <div className="sm:col-span-2">{field('email', t.contact.email, 'email')}</div>
              {field('message', t.contact.message, 'text', true)}
              <div className="sm:col-span-2">
                <Button type="submit">{t.contact.submit}</Button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  )
}
