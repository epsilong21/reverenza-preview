'use client'
import { useEffect } from 'react'

/**
 * Motion pass V1 — un solo IntersectionObserver para todas las apariciones (`[data-enter]`, estilos en globals.css).
 * - Marca `data-in` la PRIMERA vez que el elemento entra en pantalla y deja de observarlo: no se repite al subir y bajar.
 * - Lo que ya quedó por encima del viewport (ancla directa, salto largo) se marca sin esperar: no se anima fuera de pantalla.
 * - `data-motion` en <html> es lo que activa el estado inicial oculto (sin JS o con movimiento reducido, todo se ve de inmediato).
 * - Un MutationObserver recoge los elementos que se montan después de hidratar (p. ej. las entradas a Crucifixion / Head of Christ).
 * No renderiza nada.
 */
export function MotionEnter() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return
    const root = document.documentElement
    let delivered = false // ¿ha avisado alguna vez el observador?
    let broken = false // si nunca avisa, no se deja nada oculto
    const io = new IntersectionObserver(
      (entries) => {
        delivered = true
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.bottom <= 0) {
            e.target.setAttribute('data-in', '')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    const scan = (node: ParentNode) =>
      node.querySelectorAll('[data-enter]:not([data-in])').forEach((el) => (broken ? el.setAttribute('data-in', '') : io.observe(el)))
    scan(document)
    root.setAttribute('data-motion', '')
    // Seguro: IntersectionObserver entrega siempre una primera notificación por elemento observado. Si en 1,5 s no llega ninguna
    // (navegador con la API rota o limitada), se muestra todo y lo que se monte después, en vez de dejar contenido invisible.
    const watchdog = window.setTimeout(() => {
      if (delivered) return
      broken = true
      io.disconnect()
      scan(document)
    }, 1500)

    let raf = 0
    const mo = new MutationObserver(() => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        scan(document)
      })
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      window.clearTimeout(watchdog)
      if (raf) cancelAnimationFrame(raf)
      mo.disconnect()
      io.disconnect()
      root.removeAttribute('data-motion')
    }
  }, [])
  return null
}
