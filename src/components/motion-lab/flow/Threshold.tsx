'use client'
import Image from 'next/image'
import { useEffect, useRef, type CSSProperties } from 'react'
import { garments, OFFICIAL_TOTAL } from '@/data/garments'
import styles from './Threshold.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

/**
 * ACTO II · umbral. No es una escena nueva: es el último cielo (el mismo `sky-b` de la apertura) que se oscurece hasta el color
 * del final de la escena y se disuelve en el papel del catálogo, con los ocho numerales (los mismos que numeran las láminas)
 * como puente tipográfico hacia el índice. Decorativo (aria-hidden): el índice accesible es el de la colección.
 */
export function Threshold() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.setAttribute('data-in', ''), io.unobserve(e.target))),
      { threshold: 0.4 },
    )
    el.querySelectorAll('[data-n]').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <div ref={root} className={styles.threshold} aria-hidden="true">
      {/* Continuación EXACTA del último fotograma: misma capa (inset −6 %), mismo encuadre final (xPercent 3, scale 1.3) y mismo brillo.
          `.frame` es una réplica del escenario colocada justo encima del umbral: solo se ve lo que la pintura aún tiene bajo el encuadre. */}
      <div className={styles.paint}>
        <div className={styles.frame}>
          <div className={styles.sky}>
            <Image src={`${BP}/editions-study/sky-b.webp`} alt="" fill sizes="100vw" loading="lazy" draggable={false} />
          </div>
        </div>
      </div>
      <span className={styles.flip} data-tone-flip />
      <p className={styles.kicker}>
        <span>Colección REVERENZA</span>
        <span>I — {ROMAN[OFFICIAL_TOTAL - 1]}</span>
      </p>
      <ul className={styles.numerals}>
        {garments.map((g, i) => (
          <li key={g.id} data-n style={{ '--d': i } as CSSProperties}>
            {ROMAN[i]}
          </li>
        ))}
      </ul>
    </div>
  )
}
