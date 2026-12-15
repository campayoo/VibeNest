/**
 * Álbum compartido del viaje: fotos y vídeos que sube el grupo a Supabase Storage (bucket «album»).
 * Cada archivo es un elemento sincronizado `photo:<id>` con quién lo subió, su tamaño y si está
 * colgado en el tablero. Las fotos se reducen en el móvil antes de subirlas (rápido y sin gastar datos).
 */
import { supabase } from '../sync/supabase'

export interface Photo {
  id: string
  /** Ruta en el bucket: <CÓDIGO>/<id>.<ext>. */
  path: string
  type: 'image' | 'video'
  /** Quién la subió (id de miembro). */
  by: string
  w: number
  h: number
  created: number
  caption?: string
  /** Colgada en el tablero del plan. */
  pinned?: boolean
}

const MAX_SIDE = 1600
const MAX_VIDEO = 50 * 1024 * 1024

export const mediaUrl = (path: string) => supabase?.storage.from('album').getPublicUrl(path).data.publicUrl ?? ''

/** Foto reducida a JPEG (lado mayor 1600 px), respetando la orientación de la cámara. */
async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/jpeg', 0.85))
  return { blob, w, h }
}

/** Tamaño de un vídeo (para reservar su hueco antes de que cargue). */
function videoSize(file: File): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => {
      resolve({ w: v.videoWidth || 16, h: v.videoHeight || 9 })
      URL.revokeObjectURL(v.src)
    }
    v.onerror = () => resolve({ w: 16, h: 9 })
    v.src = URL.createObjectURL(file)
  })
}

export type UploadError = 'offline' | 'tooBig' | 'type' | 'failed'

/** Sube una foto o un vídeo al álbum del viaje y devuelve su elemento (sin guardarlo aún en el viaje). */
export async function uploadMedia(code: string, file: File, by: string): Promise<Photo> {
  if (!supabase) throw 'offline' satisfies UploadError
  const video = file.type.startsWith('video/')
  if (!video && !file.type.startsWith('image/')) throw 'type' satisfies UploadError
  if (video && file.size > MAX_VIDEO) throw 'tooBig' satisfies UploadError
  const id = crypto.randomUUID()
  const ext = video ? (file.type === 'video/quicktime' ? 'mov' : file.type === 'video/webm' ? 'webm' : 'mp4') : 'jpg'
  const { blob, w, h } = video ? { blob: file, ...(await videoSize(file)) } : await shrink(file)
  const path = `${code}/${id}.${ext}`
  const { error } = await supabase.storage.from('album').upload(path, blob, { contentType: video ? file.type || 'video/mp4' : 'image/jpeg', cacheControl: '31536000' })
  if (error) throw 'failed' satisfies UploadError
  return { id, path, type: video ? 'video' : 'image', by, w, h, created: Date.now() }
}
