'use client'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { BRAND, COLLECTION_NAME, garments } from '@/data/garments'
import { getGsap } from '@/lib/gsap'
import { useAllReveals } from '@/lib/useReveal'
import styles from './Hero.module.css'

const LETTERS = [...COLLECTION_NAME]

/**
 * Hero de campaña: REVERENZA a ancho completo + una cinta con las 8 prendas que atraviesa la pantalla
 * mientras se hace scroll (escenario sticky). Reveladas = mockup; selladas = silueta de forma.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reveals = useAllReveals(garments)
  const revealedCount = garments.filter((g) => reveals[g.id].state === 'revealed').length

  useEffect(() => {
    const el = root.current
    const tr = track.current
    if (!el || !tr) return
    const { gsap } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 561px)', () => {
      const trigger = { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true }
      // La cinta recorre todo su ancho a lo largo del escenario sticky.
      gsap.to(tr, { x: () => -Math.max(0, tr.scrollWidth - (tr.parentElement?.clientWidth ?? 0)), ease: 'none', scrollTrigger: trigger })
      gsap.to(el.querySelector('[data-wordmark]'), { yPercent: -10, scale: 0.94, ease: 'none', scrollTrigger: trigger })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} className={styles.hero} id="top" aria-labelledby="hero-title">
      <div className={styles.stage}>
        <div className={styles.meta}>
          <span>{BRAND}</span>
          <span>
            Colección · {revealedCount} de {garments.length} reveladas
          </span>
        </div>

        <h1 id="hero-title" className={styles.title}>
          <span className="sr-only">
            {COLLECTION_NAME} — {BRAND}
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

        <div className={styles.strip}>
          <div ref={track} className={styles.track}>
            {garments.map((g, i) => {
              const revealed = reveals[g.id].state === 'revealed'
              return (
                <figure key={g.id} className={styles.card} style={{ '--i': i, '--accent': g.theme.accent, '--sil': `url(${g.views.silhouette})` } as React.CSSProperties}>
                  <div className={styles.shot} style={{ aspectRatio: `${g.views.front.width} / ${g.views.front.height}` }}>
                    {revealed ? (
                      <Image
                        src={g.views.front.src}
                        alt={`${g.type} ${g.name} (mockup provisional)`}
                        width={g.views.front.width}
                        height={g.views.front.height}
                        sizes="(min-width: 900px) 22vw, 56vw"
                        priority={i < 2}
                        draggable={false}
                      />
                    ) : (
                      <span className={styles.sil} role="img" aria-label={`${g.teaser}: prenda aún oculta`} />
                    )}
                  </div>
                  <figcaption>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <span>{revealed ? g.name : g.teaser}</span>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>

        <a className={styles.cue} href="#coleccion">
          <span>Descubrir</span>
          <span className={styles.cueLine} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
