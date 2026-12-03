'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { COLLECTION, COLLECTION_TOTAL } from './editorialSystem'
import styles from './EditorialThresholdV71.module.css'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/**
 * Umbral V7.1 — paso del cine a las láminas.
 *
 * La secuencia cinematográfica y el sistema editorial presentan las mismas ocho piezas. Este umbral
 * declara el cambio de registro en lugar de encadenar dos pasadas iguales: el fondo va del negro del
 * cierre al papel de la primera lámina, y los numerales I–VIII hacen de puente tipográfico hacia el
 * índice. Los numerales son decorativos; el índice accesible son las propias láminas.
 *
 * Lleva el centinela [data-tone-flip] al final, donde el fondo ya es papel, para que FlowNav cambie de
 * tono en el punto correcto. Sin sticky, sin scrub y sin GSAP: no toca la apertura ni sus timelines.
 */
export function EditorialThresholdV71() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.setAttribute('data-in', '')
          io.unobserve(e.target)
        }),
      { threshold: 0.4 },
    )
    el.querySelectorAll('[data-n]').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={root}
      className={styles.threshold}
      style={{ '--paper': COLLECTION[0].theme.bg } as CSSProperties}
    >
      <section className={styles.inner} aria-labelledby="umbral-coleccion">
        <p className={styles.kicker}>REVERENZA — Colección</p>
        <h2 id="umbral-coleccion" className={styles.title}>
          Las {COLLECTION_TOTAL === 8 ? 'ocho' : COLLECTION_TOTAL} piezas, una por una
        </h2>
        <ul className={styles.numerals} aria-hidden="true">
          {COLLECTION.map((g, i) => (
            <li key={g.id} data-n style={{ '--d': i } as CSSProperties}>
              {ROMAN[i]}
            </li>
          ))}
        </ul>
      </section>
      <span className={styles.flip} data-tone-flip aria-hidden="true" />
    </div>
  )
}
