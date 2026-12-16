import { useState } from 'react'
import { Globe2, Moon, Pencil, Sun } from 'lucide-react'
import AppFooter from '../components/AppFooter'
import AppHeader from '../components/AppHeader'
import ProfileEditor from '../components/trip/ProfileEditor'
import { Avatar, Button, GlassCard, Segmented, TextField } from '../components/ui'
import AccountCard from '../components/world/AccountCard'
import { setScheme, useScheme } from '../lib/colorScheme'
import { useI18n } from '../lib/i18n'
import { saveProfile, updateProfile } from '../lib/rooms'
import { WORLD_HREF, useProfile } from '../lib/useProfile'
import { pushProfile } from '../sync/auth'
import { useTitle } from '../lib/useTitle'

/**
 * Tu perfil (el avatar de arriba a la derecha, en todas las pantallas): quién eres en los viajes
 * (apodo, color, avatar), la cuenta para tenerlo todo en cualquier dispositivo y las preferencias
 * de este dispositivo (idioma y tema). Tus países están en «Mi mundo».
 */
export default function Profile() {
  const { t } = useI18n()
  useTitle(t('profile'))
  const me = useProfile()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')

  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto max-w-2xl space-y-4 px-4 pb-16 sm:px-6">
        {editing && me && (
          <ProfileEditor me={me} onClose={() => setEditing(false)}
            onSave={(p) => { void pushProfile(updateProfile(p)); setEditing(false) }} />
        )}

        {/* Tú. Sin perfil, se crea aquí mismo con el nombre. */}
        <GlassCard className="p-5 sm:p-6">
          {me ? (
            <div className="flex min-w-0 items-center gap-4">
              <Avatar {...me} size={76} />
              <div className="min-w-0 flex-1">
                <h1 className="truncate font-display text-3xl font-semibold text-ink">{me.name}</h1>
                <Button variant="ghost" className="mt-1 -ml-2 py-1.5 text-sm" onClick={() => setEditing(true)}>
                  <Pencil className="h-4 w-4" /> {t('editProfile')}
                </Button>
              </div>
            </div>
          ) : (
            <form className="flex min-w-0 flex-col gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { saveProfile(name); setName('') } }}>
              <h1 className="font-display text-2xl font-semibold text-ink">{t('profileCreate')}</h1>
              <div className="flex items-end gap-2">
                <TextField className="flex-1" label={t('nickname')} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
                <Button type="submit" disabled={!name.trim()}>{t('save')}</Button>
              </div>
            </form>
          )}
        </GlassCard>

        <AccountCard />
        <Preferences />
        <a href={WORLD_HREF} className="glass flex items-center gap-3 rounded-2xl p-4 text-ink transition hover:shadow-md">
          <Globe2 className="h-5 w-5 text-accent" />
          <span className="flex-1 font-medium">{t('myWorld')}</span>
          <span aria-hidden="true" className="text-ink-3">→</span>
        </a>
      </main>
      <AppFooter />
    </>
  )
}

/** Preferencias del dispositivo: tema claro u oscuro e idioma. */
function Preferences() {
  const { t, lang, setLang } = useI18n()
  const scheme = useScheme()
  return (
    <GlassCard className="space-y-3 p-4">
      <p className="font-medium text-ink">{t('preferences')}</p>
      <Segmented value={scheme} onChange={setScheme}
        options={[{ value: 'light', label: <span className="inline-flex items-center gap-1.5"><Sun className="h-4 w-4" /> {t('lightMode')}</span> }, { value: 'dark', label: <span className="inline-flex items-center gap-1.5"><Moon className="h-4 w-4" /> {t('darkMode')}</span> }]} />
      <Segmented value={lang} onChange={setLang} options={[{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }]} />
    </GlassCard>
  )
}
