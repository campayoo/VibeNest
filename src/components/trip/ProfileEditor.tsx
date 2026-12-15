import { useState } from 'react'
import { Check } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { PROFILE_COLORS, type Profile } from '../../lib/rooms'
import { Avatar, Button, GlassCard, TextField } from '../ui'

const EMOJIS = ['', '😎', '🤠', '🦊', '🐼', '🐸', '🦄', '🐙', '🌴', '🏄', '🎒', '✈️', '🍕', '🎧', '⚡', '🌈']

/** Ventana para editar tu apodo, color y emoji de avatar (se ve en todo el grupo al instante). */
export default function ProfileEditor({ me, onSave, onClose }: { me: Profile; onSave: (p: Profile) => void; onClose: () => void }) {
  const { t } = useI18n()
  const [draft, setDraft] = useState(me)
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-slate-950/60 p-3 backdrop-blur-sm sm:place-items-center" onClick={onClose}>
      <GlassCard className="w-full max-w-sm space-y-4 bg-slate-900/90 p-5">
        <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSave({ ...draft, name: draft.name.trim().slice(0, 24) || me.name }) }}
          className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar {...draft} size={56} />
            <TextField className="flex-1" label={t('nickname')} value={draft.name} maxLength={24} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">{t('color')}</p>
            <div className="flex flex-wrap gap-2">
              {PROFILE_COLORS.map((c) => (
                <button key={c} type="button" aria-label={c} onClick={() => setDraft({ ...draft, color: c })}
                  className={cx('grid h-8 w-8 place-items-center rounded-full ring-2', draft.color === c ? 'ring-white' : 'ring-transparent')}
                  style={{ background: c }}>
                  {draft.color === c && <Check className="h-4 w-4 text-slate-950" />}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">{t('avatar')}</p>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((e) => (
                <button key={e || 'none'} type="button" onClick={() => setDraft({ ...draft, emoji: e || undefined })}
                  className={cx('grid h-9 w-9 place-items-center rounded-lg text-lg', (draft.emoji ?? '') === e ? 'bg-nest-500/40 ring-1 ring-nest-300' : 'bg-white/5 hover:bg-white/10')}>
                  {e || <span className="text-xs text-slate-300">{draft.name.charAt(0).toUpperCase()}</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>{t('cancel')}</Button>
            <Button type="submit">{t('save')}</Button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
