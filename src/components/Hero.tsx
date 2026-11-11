'use client'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { BRAND, COLLECTION_NAME, garments } from '@/data/garments'
import { getGsap } from '@/lib/gsap'
import { useAllReveals } from '@/lib/useReveal'
import { PlateFrame } from './PlateFrame'
import styles from './Hero.module.css'

/** El título se parte en dos bloques (REVE / RENZA): una fila en escritorio, dos líneas en móvil. */
const SPLIT = 4
const WORDS = [[...COLLECTION_NAME].slice(0, SPLIT), [...COLLECTION_NAME].slice(SPLIT)]
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
/** Prenda que abre la campaña (vista posterior: la estampa dorada sobre negro). */
const HERO_ID = 'blake-ancient'

/**
 * Hero V2 "Láminas": campo negro, REVERENZA a ancho completo y UNA prenda monumental dentro de un marco
 * de línea fina. Con el scroll (escenario sticky) la prenda avanza y crece, las letras se separan y
 * ceden protagonismo, y aparece el índice de ocho láminas que conduce a la colección.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const reveals = useAllReveals(garments)
  const hero = garments.find((g) => g.id === HERO_ID) ?? garments[0]
  const heroRevealed = reveals[hero.id].state === 'revealed'
  const revealedCount = garments.filter((g) => reveals[g.id].state === 'revealed').length
  const shot = hero.views.back

  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 561px)', () => {
      const q = gsap.utils.selector(el)
      const mobile = window.innerWidth < 900
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      })
      const spread = mobile ? 0.5 : 1.5
      // Una sola secuencia. A (0–.1): título pleno, prenda en penumbra. B (.1–.58): la prenda avanza y se
      // enciende, el título pasa a contorno y queda DETRÁS de ella. C (.58–1): la prenda cede y emerge el índice.
      const all = q('[data-letter]')
      tl.to(all, { x: (i) => `${(i - (all.length - 1) / 2) * spread}cqi`, duration: 0.5 }, 0.08)
        .to(all, { color: 'rgba(236,230,216,0)', duration: 0.3 }, 0.1)
        .to(q('[data-wordmark]'), { yPercent: mobile ? -4 : -10, opacity: 0.6, duration: 0.5 }, 0.08)
        .to(q('[data-wordmark]'), { opacity: 0.16, duration: 0.3 }, 0.58)
        .fromTo(q('[data-garment]'), { scale: 0.8, yPercent: 8, filter: 'brightness(0.5)' }, { scale: 1.06, yPercent: 0, filter: 'brightness(1)', duration: 0.46, ease: 'power2.out' }, 0.1)
        .to(q('[data-garment]'), { scale: 0.97, yPercent: -3, duration: 0.3 }, 0.58)
        .fromTo(q('[data-glow]'), { opacity: 0.25, scale: 0.7 }, { opacity: 1, scale: 1.15, duration: 0.46, ease: 'power2.out' }, 0.1)
        .to(q('[data-glow]'), { opacity: 0.55, duration: 0.3 }, 0.58)
        .fromTo(q('[data-plate]'), { scale: 0.92 }, { scale: 1, duration: 0.5 }, 0.08)
        .fromTo(q('[data-index]'), { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.2 }, 0.6)
        .fromTo(q('[data-index] li'), { opacity: 0 }, { opacity: 1, duration: 0.06, stagger: 0.03 }, 0.62)
        .to(q('[data-caption]'), { opacity: 0, duration: 0.1 }, 0.56)
        .to(q('[data-cue]'), { opacity: 0, duration: 0.1 }, 0.05)
        .set({}, {}, 1) // duración = 1 → posiciones literales en el recorrido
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
            {WORDS.map((w, wi) => (
              <span key={wi} className={styles.word} data-word>
                {w.map((l, i) => (
                  <span key={i} className={styles.letter} data-letter>
                    <span className={styles.mask}>
                      <span className={styles.letterIn} style={{ '--i': i + wi * SPLIT } as React.CSSProperties}>
                        {l}
                      </span>
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </span>
        </h1>

        <figure className={styles.plate} data-plate style={{ '--ratio': shot.width / shot.height } as React.CSSProperties}>
          <span className={styles.glow} data-glow aria-hidden="true" />
          <PlateFrame />
          <div className={styles.garment} data-garment>
            <div className={styles.lift}>
              {heroRevealed ? (
                <Image
                  src={shot.src}
                  alt={`${hero.type} ${hero.name}, vista posterior (mockup provisional)`}
                  width={shot.width}
                  height={shot.height}
                  sizes="(min-width: 900px) 44vw, 84vw"
                  priority
                  draggable={false}
                />
              ) : (
                <span className={styles.sil} role="img" aria-label={`${hero.teaser}: prenda aún oculta`} style={{ '--sil': `url(${hero.views.silhouette})` } as React.CSSProperties} />
              )}
            </div>
          </div>
          <figcaption className={styles.plateCaption} data-caption>
            <span>Lámina I</span>
            <span>{heroRevealed ? hero.name : hero.teaser}</span>
          </figcaption>
        </figure>

        <ol className={styles.index} data-index aria-label="Índice de láminas">
          {garments.map((g, i) => {
            const r = reveals[g.id]
            return (
              <li key={g.id} data-state={r.state}>
                <a href={`#prenda-${g.id}`}>
                  <span className={styles.roman}>{ROMAN[i]}</span>
                  <span className={styles.indexName}>{r.state === 'revealed' ? g.name : r.state === 'soon' ? 'Próximamente' : 'Sellada'}</span>
                </a>
              </li>
            )
          })}
        </ol>

        <a className={styles.cue} href="#coleccion" data-cue>
          <span>Descubrir</span>
          <span className={styles.cueLine} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
