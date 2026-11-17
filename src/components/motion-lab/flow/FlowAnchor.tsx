'use client'
import { useEffect } from 'react'
import { getGsap } from '@/lib/gsap'

/**
 * V1.4.1 — Aterrizaje en un ancla (`#prenda-crucifixion`) dentro del flujo experimental.
 * Problema: la apertura es una escena fija de ~900 svh (pin-spacer de ScrollTrigger) y las salas se montan después del primer pintado,
 * así que el scroll nativo al ancla se resuelve contra un layout que todavía no es el definitivo y la página se queda arriba.
 * Solución, sin temporizadores como único criterio: se espera a las fuentes, se refresca ScrollTrigger y se re-alinea el destino
 * mientras la altura del documento siga cambiando; termina cuando la posición es estable durante unos fotogramas.
 * Si la persona toca, rueda o usa el teclado, se cancela de inmediato (nunca se pelea con el scroll del usuario).
 * Con el destino ya alineado, recibe foco lógico (sin provocar otro salto).
 */
/** Progreso «asentado» de la lámina (Plate) en el que ya se ven título y prenda. */
// Mismos valores que `FLOW` de Plate.tsx: fragment (Crucifixion) 0.3, plate (Blake Ancient, Head of Christ) 0.26.
const SETTLED: Record<string, number> = { 'prenda-blake-ancient': 0.26, 'prenda-crucifixion': 0.3, 'prenda-head-of-christ': 0.26 }

export function FlowAnchor() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return
    let cancelled = false
    let raf = 0
    const cancel = () => {
      cancelled = true
      if (raf) cancelAnimationFrame(raf)
    }
    const evts: (keyof WindowEventMap)[] = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    evts.forEach((e) => window.addEventListener(e, cancel, { passive: true, once: true }))

    const run = async () => {
      try {
        await document.fonts?.ready
      } catch {
        /* sin API de fuentes: se sigue */
      }
      if (cancelled) return
      const { ScrollTrigger } = getGsap()
      let lastH = -1
      let stable = 0
      let frames = 0
      const MAX_FRAMES = 360 // tope de seguridad (~6 s); el criterio real es la estabilidad
      const tick = () => {
        if (cancelled) return
        frames++
        const el = document.getElementById(id)
        if (!el) {
          if (frames < MAX_FRAMES) raf = requestAnimationFrame(tick)
          return
        }
        const h = document.documentElement.scrollHeight
        if (h !== lastH) {
          lastH = h
          stable = 0
          ScrollTrigger.refresh()
        }
        // Crucifixion: se aterriza en el punto «asentado» de su lámina (el mismo que usa Plate), no en el progreso 0 (fondo vacío).
        // Solo si la coreografía de scroll está activa (mismas condiciones que Plate); con movimiento reducido la lámina es estática y se aterriza al inicio.
        const settle = SETTLED[id] ?? 0
        const live = settle > 0 && window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 561px)').matches
        const top = el.getBoundingClientRect().top + (live ? settle * Math.max(0, el.offsetHeight - window.innerHeight) : 0)
        if (Math.abs(top) > 1) {
          stable = 0
          window.scrollTo({ top: window.scrollY + top, behavior: 'instant' as ScrollBehavior })
        } else {
          stable++
        }
        if (stable >= 24 || frames >= MAX_FRAMES) {
          if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
          el.focus({ preventScroll: true })
          evts.forEach((e) => window.removeEventListener(e, cancel))
          return
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    run()
    return () => {
      cancel()
      evts.forEach((e) => window.removeEventListener(e, cancel))
    }
  }, [])

  // Enlaces internos (Nav «Prendas», catálogo, navegación entre prendas): el salto nativo aterriza en el progreso 0 de la lámina (un marco casi vacío).
  // Con la coreografía de scroll activa se aterriza en su punto «asentado», igual que al cargar con #ancla. Sin ella (movimiento reducido,
  // pantallas bajas) o con modificadores, el comportamiento nativo no se toca. La página ya está montada: basta una medición, sin bucle de estabilidad.
  // El mismo punto se aplica cuando el hash cambia dentro de la página sin pasar por un clic (editar la URL, Atrás/Adelante entre anclas):
  // el navegador ya hizo su salto nativo al progreso 0 y aquí se corrige a ese punto (el evento `hashchange` llega después del salto).
  useEffect(() => {
    const LIVE = '(prefers-reduced-motion: no-preference) and (min-height: 561px)'
    /** Lleva la lámina `id` a su punto asentado. Devuelve false (sin tocar nada) si no aplica: prenda sin lámina, movimiento reducido o pantalla baja. */
    const settleTo = (id: string): boolean => {
      const settle = SETTLED[id] ?? 0
      const el = document.getElementById(id)
      if (!settle || !el || !window.matchMedia(LIVE).matches) return false
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + settle * Math.max(0, el.offsetHeight - window.innerHeight), behavior: 'instant' as ScrollBehavior })
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
      el.focus({ preventScroll: true })
      return true
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="#prenda-"]')
      if (!a) return
      const id = decodeURIComponent((a.getAttribute('href') ?? '').slice(1))
      const settle = SETTLED[id] ?? 0
      if (!settle || !document.getElementById(id) || !window.matchMedia(LIVE).matches) return
      e.preventDefault()
      window.history.pushState(null, '', `#${id}`)
      settleTo(id)
    }
    const onHashChange = () => {
      let id = ''
      try {
        id = decodeURIComponent(window.location.hash.slice(1))
      } catch {
        return
      }
      if (id) settleTo(id)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return null
}
