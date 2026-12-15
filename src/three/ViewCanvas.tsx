import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { Canvas } from '@react-three/fiber'

/**
 * Lienzo 3D que solo pinta mientras se ve: al salir de pantalla (scroll, otra sección) pasa a
 * frameloop "never" y deja de gastar GPU y batería, que en móviles modestos es lo que más se nota.
 * Al volver a verse sigue donde estaba. Mismas props que <Canvas>.
 */
export default function ViewCanvas(props: ComponentProps<typeof Canvas>) {
  const box = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const el = box.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={box} className="h-full w-full">
      <Canvas {...props} frameloop={visible ? props.frameloop ?? 'always' : 'never'} />
    </div>
  )
}
