import { Component, type ErrorInfo, type ReactNode } from 'react'

/** Tras publicar una versión nueva, una pestaña abierta puede pedir trozos de código que ya no existen. */
const STALE_CHUNK = /dynamically imported module|Importing a module script failed|error loading dynamically/i
const RELOADED = 'vn.reloadedForChunk'

interface Props {
  /** Qué pintar si algo dentro falla. Recibe un botón para reintentar. */
  fallback: (retry: () => void) => ReactNode
  children: ReactNode
}

/**
 * Red de seguridad: si una parte de la interfaz falla (un dato inesperado, la vista 3D sin WebGL…)
 * se muestra `fallback` en su lugar en vez de dejar la página en blanco. Si el fallo es por una versión
 * nueva publicada mientras la pestaña estaba abierta, recarga la página una sola vez.
 */
export default class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (STALE_CHUNK.test(String(error?.message)) && !sessionStorage.getItem(RELOADED)) {
      sessionStorage.setItem(RELOADED, '1')
      location.reload()
      return
    }
    console.error('[VibeNest]', error, info.componentStack)
  }

  render() {
    return this.state.failed ? this.props.fallback(() => this.setState({ failed: false })) : this.props.children
  }
}
