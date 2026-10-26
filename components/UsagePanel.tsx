import { formatReset } from '@/app/format'
import type { NotchState, UsageData, UsageLimit } from '@/app/types'

const LABELS: Record<string, string> = {
  session: '5-hour session',
  five_hour: '5-hour session',
  weekly_all: 'Weekly (all models)',
  seven_day: 'Weekly (all models)',
  weekly_opus: 'Weekly (Opus)',
  weekly_sonnet: 'Weekly (Sonnet)',
}

function labelFor(l: UsageLimit) {
  const base = LABELS[l.kind] ?? l.kind.replace(/_/g, ' ')
  return l.scope && !base.toLowerCase().includes(l.scope.toLowerCase()) ? `${base} · ${l.scope}` : base
}

function money(n: number | null, currency: string) {
  return n === null ? '–' : new Intl.NumberFormat([], { style: 'currency', currency }).format(n)
}

const titleCase = (s: string) => s[0].toUpperCase() + s.slice(1)

interface LimitListProps {
  usage: UsageData
  now: number
}

function LimitList({ usage, now }: LimitListProps) {
  const credits = usage.credits
  return (
    <>
      <ul className='space-y-2'>
        {usage.limits.map((l) => {
          const pct = Math.min(Math.max(l.percent, 0), 100)
          return (
            <li key={`${l.kind}-${l.scope}`}>
              <p className='flex justify-between'>
                <span className='font-semibold'>{labelFor(l)}</span>
                <span className={l.severity === 'normal' ? '' : 'text-amber-400'}>{Math.round(pct)}%</span>
              </p>
              <div className='my-1 h-1 rounded-full bg-white/15'>
                <div className='h-1 rounded-full bg-white' style={{ width: `${pct}%` }} />
              </div>
              <p className='text-white/50'>{formatReset(l.resetsAt, now)}</p>
            </li>
          )
        })}
        {usage.limits.length === 0 && <li className='text-white/50'>No limits reported</li>}
      </ul>
      {credits && (
        <p className='mt-2 flex justify-between border-t border-white/10 pt-2'>
          <span className='font-semibold'>Extra usage</span>
          <span className='text-white/60'>
            {credits.enabled
              ? `${money(credits.used, credits.currency)} used${credits.limit !== null ? ` of ${money(credits.limit, credits.currency)}` : ''}`
              : `off${credits.reason ? ` (${credits.reason.replace(/_/g, ' ')})` : ''}`}
          </span>
        </p>
      )}
    </>
  )
}

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

interface Props {
  state: NotchState
  now: number
}

export default function UsagePanel({ state, now }: Props) {
  const { usage, plan, updatedAt, error, agentUsage, settings } = state
  const codex = agentUsage.codex

  return (
    <div className='border-t border-white/10 pb-3 pt-2 text-[11px] leading-tight'>
      {settings.agents.claude && (
        <section>
          <p className='mb-2 flex justify-between text-white/50'>
            <span>Claude · {plan ? titleCase(plan) : 'plan unknown'}</span>
            <span>{updatedAt ? `updated ${time(updatedAt)}` : 'no data yet'}</span>
          </p>
          {usage && <LimitList usage={usage} now={now} />}
          {error && <p className='mt-2 text-center text-amber-400'>{error}</p>}
        </section>
      )}
      {settings.agents.codex && (
        <section className={settings.agents.claude ? 'mt-3 border-t border-white/10 pt-2' : ''}>
          <p className='mb-2 flex justify-between text-white/50'>
            <span>Codex · {codex?.plan ? titleCase(codex.plan) : 'plan unknown'}</span>
            <span>{codex ? `updated ${time(codex.updatedAt)}` : 'no data yet'}</span>
          </p>
          {codex ? <LimitList usage={codex} now={now} /> : <p className='text-white/50'>No Codex usage found. Run a Codex turn first.</p>}
        </section>
      )}
    </div>
  )
}
