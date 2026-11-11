'use client'
import { useEffect, useRef } from 'react'
import { products } from '@/data/products'
import { getGsap } from '@/lib/gsap'
import { useAllReveals } from '@/lib/useReveal'
import { BoardArt } from './BoardArt'
import styles from './Hero.module.css'

const LETTERS = ['M', 'N', 'F', 'S', 'T', 'O']

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const reveals = useAllReveals(products)
  const revealedCount = products.filter((p) => reveals[p.id].state === 'revealed').length

  // Deriva suave de las tablas y del wordmark con el scroll (solo sin movimiento reducido).
  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 }
      el.querySelectorAll<HTMLElement>('[data-drift]').forEach((b) => {
        gsap.to(b, { xPercent: Number(b.dataset.drift), ease: 'none', scrollTrigger: trigger })
      })
      gsap.to(el.querySelector('[data-wordmark]'), { yPercent: -14, ease: 'none', scrollTrigger: trigger })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} className={styles.hero} id="top" aria-labelledby="hero-title">
      <div className={styles.meta}>
        <span>Drop 01</span>
        <span>
          {revealedCount} de {products.length} reveladas
        </span>
      </div>

      <h1 id="hero-title" className={styles.title}>
        <span className="sr-only">MNFSTO — ART DEPT</span>
        <span className={styles.dept} aria-hidden="true">
          ART&nbsp;&nbsp;DEPT
        </span>
        <span className={styles.wordmark} data-wordmark aria-hidden="true">
          {LETTERS.map((l, i) => (
            <span key={i} className={styles.mask}>
              <span className={styles.letter} style={{ '--i': i } as React.CSSProperties}>
                {l}
              </span>
            </span>
          ))}
        </span>
      </h1>

      <div className={styles.collage}>
        {products.map((p, i) => (
          <figure key={p.id} className={styles.board} style={{ '--i': i } as React.CSSProperties}>
            {/* La entrada (CSS) y la deriva por scroll (GSAP) van en elementos distintos para no pisarse. */}
            <div data-drift={i % 2 === 0 ? -9 : 9}>
              <BoardArt
                product={p}
                revealed={reveals[p.id].state === 'revealed'}
                sizes="(min-width: 900px) 56vw, 88vw"
                priority={i === 0}
              />
            </div>
          </figure>
        ))}
      </div>

      <a className={styles.cue} href="#drop">
        <span>Descubrir</span>
        <span className={styles.cueLine} aria-hidden="true" />
      </a>
    </section>
  )
}
