import { useState } from 'react'
import { EyeOff, Lock } from 'lucide-react'
import { euros, parseEuros } from '../../lib/budget'
import { useI18n } from '../../lib/i18n'
import type { Profile } from '../../lib/rooms'
import { useSecretBudget } from '../../sync/secretBudget'
import { Avatar, Button, GlassCard } from '../ui'

interface Props {
  code: string
  me: Profile
  members: Profile[]
  /** Coste estimado por persona del plan actual, para comparar con el límite común. */
  planned?: number
}

/**
 * Presupuesto secreto: nadie tiene que decir en voz alta cuánto puede gastar.
 * Cada uno pone su máximo en privado y el grupo solo ve hasta dónde llegáis todos.
 */
export default function SecretBudgetCard({ code, me, members, planned }: Props) {
  const { t, lang } = useI18n()
  const { available, mine, summary, error, save } = useSecretBudget(code, me.id)
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(false)
  if (!available) return null

  const answered = members.filter((m) => summary?.members.includes(m.id))
  const limit = summary?.limit ?? null
  const submit = () => {
    const n = parseEuros(text)
    if (n && n > 0) void save(Math.round(n)).then(() => { setEditing(false); setText('') })
  }

  return (
    <GlassCard className="space-y-4 p-5">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div>
          <p className="font-semibold text-ink">{t('secretTitle')}</p>
          <p className="text-sm text-ink-3">{t('secretText')}</p>
        </div>
      </div>

      {limit !== null ? (
        <div className="rounded-xl bg-inset p-4">
          <p className="text-sm text-ink-3">{t('secretLimit')}</p>
          <p className="font-display text-3xl font-semibold text-ink">{euros(limit, lang)} <span className="text-base font-normal text-ink-3">{t('pp')}</span></p>
          {planned !== undefined && (
            <p className={planned <= limit ? 'text-sm text-emerald-700 dark:text-emerald-300' : 'text-sm text-rose-700 dark:text-rose-300'}>
              {planned <= limit ? t('secretFits') : `${t('secretOver')} ${euros(planned - limit, lang)}`} ({t('secretPlan')} {euros(planned, lang)})
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-xl bg-inset p-4 text-sm text-ink-3">{t('secretWaiting')}</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex -space-x-2">{answered.map((m) => <Avatar key={m.id} name={m.name} color={m.color} emoji={m.emoji} size={28} />)}</div>
        <span className="mr-auto text-sm text-ink-3">{answered.length}/{members.length} {t('secretAnswered')}</span>
        {mine !== undefined && !editing ? (
          <button type="button" onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
            <EyeOff className="h-4 w-4" /> {t('secretMine')} {euros(mine, lang)}
          </button>
        ) : (
          <form className="flex w-full gap-2 sm:w-auto" onSubmit={(e) => { e.preventDefault(); submit() }}>
            <input value={text} onChange={(e) => setText(e.target.value)} inputMode="decimal" placeholder={t('secretPh')} aria-label={t('secretPh')}
              className="min-w-0 flex-1 rounded-lg border border-ink/10 bg-inset px-3 py-2 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none sm:w-40" />
            <Button type="submit" className="py-2 text-sm" disabled={!parseEuros(text)}>{t('secretSave')}</Button>
          </form>
        )}
      </div>
      {error && <p className="text-sm text-rose-600">{t('secretError')}</p>}
    </GlassCard>
  )
}
