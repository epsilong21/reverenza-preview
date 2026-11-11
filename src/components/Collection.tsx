'use client'
import { useEffect, useRef } from 'react'
import { BRAND, COLLECTION_NAME, garments } from '@/data/garments'
import { splitRemaining } from '@/lib/reveal'
import { useAllReveals } from '@/lib/useReveal'
import styles from './Collection.module.css'

const WORDS = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Las ocho']

/**
 * Introducción a la colección (copy provisional = propuesta editorial, NO texto oficial de marca)
 * + índice vivo de las 8 prendas, enlazado a sus salas.
 */
export function Collection() {
  const root = useRef<HTMLElement>(null)
  const reveals = useAllReveals(garments)
  const count = garments.filter((g) => reveals[g.id].state === 'revealed').length

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.setAttribute('data-in', ''), io.unobserve(e.target))),
      { threshold: 0.3 },
    )
    el.querySelectorAll('[data-line]').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <section ref={root} id="coleccion" className={styles.section} aria-labelledby="coleccion-title">
      <p className={styles.eyebrow}>
        <span>01</span> La colección
      </p>
      <h2 id="coleccion-title" className={styles.statement}>
        <span className={styles.line} data-line style={{ '--d': 0 } as React.CSSProperties}>
          <span>
            <em>{COLLECTION_NAME}</em>
          </span>
        </span>
        <span className={styles.line} data-line style={{ '--d': 1 } as React.CSSProperties}>
          <span>Ocho prendas.</span>
        </span>
        <span className={styles.line} data-line style={{ '--d': 2 } as React.CSSProperties}>
          <span>
            {WORDS[count]} {count === 1 ? 'está' : 'están'} a la vista.
          </span>
        </span>
        <span className={styles.line} data-line style={{ '--d': 3 } as React.CSSProperties}>
          <span>El resto llega con fecha.</span>
        </span>
      </h2>
      <p className={styles.lede}>{BRAND}. Cada prenda se revela por separado; entra en cada una para ver su frente, su espalda y su ficha.</p>

      <ol className={styles.index} aria-label="Índice de prendas">
        {garments.map((g, i) => {
          const r = reveals[g.id]
          const { days, hours } = splitRemaining(r.remainingMs)
          const status =
            r.state === 'revealed'
              ? 'Revelada'
              : r.state === 'soon'
                ? 'Próximamente'
                : r.intense
                  ? `${String(days * 24 + hours).padStart(2, '0')} h`
                  : `${days} d ${hours} h`
          return (
            <li key={g.id} data-state={r.state} data-line style={{ '--d': 4 + i * 0.4 } as React.CSSProperties}>
              <a href={`#prenda-${g.id}`}>
                <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.name}>{r.state === 'revealed' ? g.name : g.teaser}</span>
                <span className={styles.status}>{status}</span>
                <span className={styles.bar} aria-hidden="true" />
              </a>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
