import { useState, type ChangeEvent } from 'react'
import { Camera, Download, Images, Pin, PinOff, Play, Trash2, X } from 'lucide-react'
import { mediaUrl, uploadMedia, type Photo, type UploadError } from '../../lib/album'
import { cx } from '../../lib/cx'
import { useI18n, type TKey } from '../../lib/i18n'
import type { Profile } from '../../lib/rooms'
import { Avatar, Button, GlassCard, Segmented } from '../ui'
import Dialog from '../Dialog'

interface Props {
  code: string
  me: Profile
  members: Profile[]
  photos: Photo[]
  onPut: (p: Photo) => void
  onRemove: (id: string) => void
}

const ERR: Record<UploadError, TKey> = { offline: 'al_err_offline', tooBig: 'al_err_tooBig', type: 'al_err_type', failed: 'al_err_failed' }

/** Miniatura de una foto o vídeo (el vídeo enseña su primer fotograma y un icono de play). */
function Media({ p, className, controls = false }: { p: Photo; className?: string; controls?: boolean }) {
  const src = mediaUrl(p.path)
  if (p.type === 'video') {
    return controls
      ? <video src={src} controls playsInline autoPlay className={className} />
      : (
        <span className="relative block">
          <video src={`${src}#t=0.1`} muted playsInline preload="metadata" className={className} />
          <Play className="absolute top-1/2 left-1/2 h-10 w-10 -translate-1/2 fill-white/90 text-white drop-shadow" />
        </span>
      )
  }
  return <img src={src} alt={p.caption ?? ''} loading="lazy" className={className} />
}

/**
 * Álbum compartido: todos suben fotos y vídeos y los ven al momento. Se ve como muro (cuadrícula)
 * o como álbum de papel (páginas con esquineras y pie de foto), y las mejores se cuelgan en el tablero.
 */
export default function AlbumSection({ code, me, members, photos, onPut, onRemove }: Props) {
  const { t, lang } = useI18n()
  const [view, setView] = useState<'wall' | 'book'>('wall')
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<TKey | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const current = photos.find((p) => p.id === open)
  const member = (id: string) => members.find((m) => m.id === id)
  const day = (ms: number) => new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short' }).format(ms)

  /** Sube los archivos uno a uno (en el móvil la conexión manda) y los añade al viaje según llegan. */
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!files.length) return
    setError(null)
    setProgress({ done: 0, total: files.length })
    for (const [i, f] of files.entries()) {
      try {
        onPut(await uploadMedia(code, f, me.id))
      } catch (err) {
        setError(ERR[(typeof err === 'string' ? err : 'failed') as UploadError] ?? 'al_err_failed')
      }
      setProgress({ done: i + 1, total: files.length })
    }
    setProgress(null)
  }

  const pages = Array.from({ length: Math.ceil(photos.length / 2) }, (_, i) => photos.slice(i * 2, i * 2 + 2))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className={cx('inline-flex cursor-pointer items-center gap-2 rounded-xl bg-nest-solid px-4 py-2.5 font-medium text-white shadow-lg shadow-nest-600/30 transition hover:bg-nest-600',
          progress && 'pointer-events-none opacity-70')}>
          <Camera className="h-5 w-5" />
          {progress ? `${t('al_uploading')} ${progress.done}/${progress.total}…` : t('al_add')}
          <input type="file" accept="image/*,video/*" multiple className="sr-only" onChange={(e) => void upload(e)} />
        </label>
        {photos.length > 0 && (
          <Segmented value={view} onChange={setView} className="ml-auto"
            options={[{ value: 'wall', label: t('al_wall') }, { value: 'book', label: t('al_book') }]} />
        )}
      </div>
      {error && <p className="text-sm text-rose-600 dark:text-rose-300">{t(error)}</p>}

      {!photos.length ? (
        <GlassCard className="grid place-items-center gap-2 p-10 text-center">
          <Images className="h-12 w-12 text-accent" strokeWidth={1.5} aria-hidden="true" />
          <p className="font-display text-xl font-semibold text-ink">{t('al_empty')}</p>
          <p className="max-w-sm text-sm text-ink-3">{t('al_emptyText')}</p>
        </GlassCard>
      ) : view === 'wall' ? (
        <div className="columns-2 gap-2 sm:columns-3 lg:columns-4">
          {photos.map((p) => (
            <button key={p.id} type="button" onClick={() => setOpen(p.id)} className="relative mb-2 block w-full overflow-hidden rounded-xl bg-inset">
              <Media p={p} className="block h-auto w-full" />
              {p.pinned && <span className="absolute top-2 right-2 rounded-full bg-white/90 p-1 text-rose-600 shadow" title={t('al_pinned')}><Pin className="h-3.5 w-3.5" /></span>}
            </button>
          ))}
        </div>
      ) : (
        // Álbum de papel: páginas con fotos montadas con esquineras; se pasan deslizando.
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
          {pages.map((pg, i) => (
            <div key={i} className="album-page w-[min(86vw,26rem)] shrink-0 snap-center p-5">
              <p className="mb-3 flex justify-between font-mono text-[11px] tracking-[.18em] text-stone-500 uppercase">
                <span>{day(pg[0].created)}</span><span>{t('al_page')} {i + 1}</span>
              </p>
              <div className="space-y-5">
                {pg.map((p, j) => (
                  <button key={p.id} type="button" onClick={() => setOpen(p.id)} className={cx('album-mount block w-full', j % 2 ? 'rotate-1' : '-rotate-1')}>
                    <Media p={p} className="block aspect-[4/3] w-full object-cover" />
                    <span className="mt-2 block min-h-6 text-center font-display text-base text-stone-800 italic">{p.caption ?? ''}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {current && (
        <Dialog className="fixed inset-0 z-[60] flex flex-col bg-black/90" label={t('al_title')} onClose={() => setOpen(null)}>
          <div className="flex items-center gap-3 p-3 text-white">
            {member(current.by) && <Avatar {...member(current.by)!} size={30} />}
            <span className="min-w-0 flex-1 truncate text-sm text-white/80">{t('al_by')} {member(current.by)?.name ?? '—'} · {day(current.created)}</span>
            <button type="button" onClick={() => setOpen(null)} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label={t('done')}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid min-h-0 flex-1 place-items-center px-3">
            <Media p={current} controls className="max-h-full max-w-full rounded-lg object-contain" />
          </div>
          <div className="space-y-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <input key={current.id} defaultValue={current.caption ?? ''} maxLength={80} placeholder={t('al_caption')}
              onBlur={(e) => e.target.value.trim() !== (current.caption ?? '') && onPut({ ...current, caption: e.target.value.trim() || undefined })}
              className="w-full rounded-xl bg-white/10 px-3 py-2.5 text-white placeholder:text-white/50 focus:bg-white/15 focus:outline-none" />
            <div className="flex flex-wrap gap-2">
              <Button className="flex-1" onClick={() => onPut({ ...current, pinned: !current.pinned })}>
                {current.pinned ? <><PinOff className="h-4 w-4" /> {t('al_unpin')}</> : <><Pin className="h-4 w-4" /> {t('al_pin')}</>}
              </Button>
              <a href={mediaUrl(current.path)} download target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-medium text-white hover:bg-white/25">
                <Download className="h-4 w-4" />
              </a>
              {current.by === me.id && (
                <button type="button" onClick={() => { onRemove(current.id); setOpen(null) }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-medium text-white hover:bg-rose-500/60" aria-label={t('al_remove')}>
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
