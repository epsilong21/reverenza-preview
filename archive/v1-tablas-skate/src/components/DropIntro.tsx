'use client'
import { useEffect, useRef } from 'react'
import { products } from '@/data/products'
import { splitRemaining } from '@/lib/reveal'
import { useAllReveals } from '@/lib/useReveal'
import styles from './DropIntro.module.css'

const WORDS = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro']

/** Introducción al drop: frases breves + indicador vivo de las cuatro piezas. */
export function DropIntro() {
  const root = useRef<HTMLElement>(null)
  const reveals = useAllReveals(products)
  const count = products.filter((p) => reveals[p.id].state === 'revealed').length

  // Entrada de las líneas al cruzar el viewport (IntersectionObserver; sin JS queda visible).
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.setAttribute('data-in', ''), io.unobserve(e.target))),
      { threshold: 0.35 },
    )
    el.querySelectorAll('[data-line]').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <section ref={root} id="drop" className={styles.drop} aria-labelledby="drop-title">
      <p className={styles.eyebrow}>
        <span>01</span> El drop
      </p>
      <h2 id="drop-title" className={styles.statement}>
        <span className={styles.line} data-line style={{ '--d': 0 } as React.CSSProperties}>
          <span>Cuatro tablas.</span>
        </span>
        <span className={styles.line} data-line style={{ '--d': 1 } as React.CSSProperties}>
          <span>
            <em>{WORDS[count]}</em> {count === 1 ? 'está' : 'están'} a la vista.
          </span>
        </span>
        <span className={styles.line} data-line style={{ '--d': 2 } as React.CSSProperties}>
          <span>El resto llega con fecha.</span>
        </span>
      </h2>

      <ol className={styles.slots} aria-label="Estado de las cuatro piezas">
        {products.map((p, i) => {
          const r = reveals[p.id]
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
            <li key={p.id} className={styles.slot} data-state={r.state} data-line style={{ '--d': 3 + i } as React.CSSProperties}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.bar} aria-hidden="true" />
              <span className={styles.name}>{r.state === 'revealed' ? p.name : p.teaser}</span>
              <span className={styles.status}>{status}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
