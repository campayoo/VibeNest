import { useState } from 'react'
import { flyBird } from '../../lib/bird'
import { track } from '../../lib/track'
import { useI18n } from '../../lib/i18n'
import { displayName, shareLink, type Room } from '../../lib/rooms'

/**
 * Invitar al grupo. En el móvil abre el menú de compartir del sistema; en el ordenador copia el enlace.
 * También da el enlace de WhatsApp con el texto ya escrito.
 */
export function useInvite(room: Room) {
  const { t, lang } = useI18n()
  const [copied, setCopied] = useState(false)
  const dest = room.trip.destination
  const link = shareLink(room.code, dest, lang)
  const text = `${t('inviteText')} ${dest ? `${dest.flag} ${dest.city}` : displayName(room.name, room.code)}`

  /** `from`: el botón pulsado, de donde sale volando el pájaro. */
  const invite = async (from?: Element | null) => {
    track('invite_share')
    flyBird(from)
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      return navigator.share({ title: displayName(room.name, room.code, dest?.city), text, url: link }).catch(() => {})
    }
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return { invite, copied, whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}: ${link}`)}` }
}
