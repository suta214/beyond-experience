import type { Status } from '../../data/simulation'
import { useI18n } from '../../i18n/context'

const dot: Record<Status, string> = {
  operational: 'bg-status-ok',
  warning: 'bg-status-warn',
  offline: 'bg-status-off',
}
const tone: Record<Status, string> = {
  operational: 'text-status-ok bg-status-ok/10',
  warning: 'text-status-warn bg-status-warn/10',
  offline: 'text-status-off bg-status-off/10',
}

/** Status is conveyed by text + colour (never colour alone). */
export function StatusPill({ status, className = '' }: { status: Status; className?: string }) {
  const { t } = useI18n()
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[status]} ${className}`}>
      <span className={`size-1.5 rounded-full ${dot[status]} ${status !== 'operational' ? 'animate-pulse-dot' : ''}`} aria-hidden />
      {t.status[status]}
    </span>
  )
}

export function StatusDot({ status }: { status: Status }) {
  return <span className={`inline-block size-2 shrink-0 rounded-full ${dot[status]}`} aria-hidden />
}
