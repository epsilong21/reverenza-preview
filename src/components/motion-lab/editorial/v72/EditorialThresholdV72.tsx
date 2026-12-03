'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import styles from '../EditorialThresholdV71.module.css'

/**
 * Umbral V7.1, sin cambios visuales: el mismo módulo CSS y la misma coreografía de numerales.
 * Lo único distinto es que el total y el papel llegan por props, para no importar el catálogo
 * desde el cliente (ver `src/lib/release.ts`).
 */
export function EditorialThresholdV72({
  numerals, total, paper,
}: { numerals: string[]; total: number; paper: string }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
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
    <div ref={root} className={styles.threshold} style={{ '--paper': paper } as CSSProperties}>
      <section className={styles.inner} aria-labelledby="umbral-coleccion">
        <p className={styles.kicker}>REVERENZA — Colección</p>
        <h2 id="umbral-coleccion" className={styles.title}>
          Las {total === 8 ? 'ocho' : total} piezas, una por una
        </h2>
        <ul className={styles.numerals} aria-hidden="true">
          {numerals.map((n, i) => (
            <li key={n} data-n style={{ '--d': i } as CSSProperties}>{n}</li>
          ))}
        </ul>
      </section>
      <span className={styles.flip} data-tone-flip aria-hidden="true" />
    </div>
  )
}
