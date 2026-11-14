'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { garmentById, type Garment } from '@/data/garments'
import { useReveal } from '@/lib/useReveal'
import { EditionsStudy } from '../editions/EditionsStudy'
import { Threshold } from './Threshold'
import styles from './ReverenzaFlow.module.css'

const need = (id: string): Garment => {
  const g = garmentById(id)
  if (!g) throw new Error(`REVERENZA flow: falta la prenda «${id}» en garments.ts`)
  return g
}
// Las dos prendas que cuelgan en la apertura (Acto I). Su estado sale de los MISMOS datos y del MISMO reloj que las salas del Acto III.
const BLAKE = need('blake-ancient')
const CRUCI = need('crucifixion')

/**
 * Acto I + Acto II de la ruta experimental `/motion-lab/reverenza-flow`.
 *  - Acto I: la escena pictórica V1.2 (EditionsStudy, timeline intacto, 900 svh) como apertura de la landing.
 *  - Acto II: el umbral (Threshold) que disuelve el último cielo en el papel del catálogo.
 *  - Salto «Ir a la colección»: la apertura es larga; quien ya la vio (o no quiere verla) llega al catálogo en un gesto.
 * El Acto III (catálogo real) lo compone la página con los componentes de la landing V2.5.
 */
export function ReverenzaFlow() {
  const blake = useReveal(BLAKE)
  const cruci = useReveal(CRUCI)
  const opening = useRef<HTMLDivElement>(null)
  const skip = useRef<HTMLAnchorElement>(null)
  const [inOpening, setInOpening] = useState(true)

  useEffect(() => {
    const el = opening.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInOpening(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Salida del cierre: al soltarse el escenario fijo (progreso = 1) sus textos (frase final, enlace, crédito) suben con la página y pasaban bajo la Nav.
  // --exit (0 → 1) se mide con la distancia ya recorrida desde esa suelta (misma fuente que el scrub: el scroll) y los desvanece en ~28 % de la pantalla;
  // vuelve a 0 al retroceder. Al llegar a 1 se marcan data-exit="done" (visibility:hidden → sin foco ni clics). La pintura y las tablas no se tocan.
  useEffect(() => {
    const host = opening.current
    const scene = host?.firstElementChild as HTMLElement | null
    if (!host || !scene) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const released = vh - host.getBoundingClientRect().bottom // > 0 solo tras soltarse el escenario fijo
      const e = Math.min(1, Math.max(0, released / (vh * 0.28)))
      const q = Math.round(e * 200) / 200
      if (q === last) return
      last = q
      scene.style.setProperty('--exit', String(q))
      if (q >= 1) scene.setAttribute('data-exit', 'done')
      else scene.removeAttribute('data-exit')
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // Al final de la escena ya aparece la salida dentro de la propia escena: el salto se retira (sin re-render por fotograma).
  const onProgress = useCallback((p: number) => {
    skip.current?.setAttribute('data-late', p > 0.86 ? 'true' : 'false')
  }, [])

  return (
    <div id="top" className={styles.flow}>
      <div ref={opening}>
        <EditionsStudy
          embedded
          onProgress={onProgress}
          cta={{ href: '#coleccion', label: 'Descubrir la colección' }}
          sealed={{
            ...(blake.state === 'revealed' ? {} : { blake: BLAKE.teaser }),
            ...(cruci.state === 'revealed' ? {} : { cruci: CRUCI.teaser }),
          }}
        />
      </div>
      <a ref={skip} href="#coleccion" className={styles.skip} data-show={inOpening} data-late="false">
        Ir a la colección
      </a>
      <Threshold />
    </div>
  )
}
