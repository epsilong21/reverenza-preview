'use client'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { BRAND, COLLECTION_NAME, officialGarments } from '@/data/garments'
import { getGsap } from '@/lib/gsap'
import { IS_PRESENTATION } from '@/lib/mode'
import { splitRemaining } from '@/lib/reveal'
import { useAllReveals } from '@/lib/useReveal'
import styles from './Collection.module.css'

const WORDS = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Las ocho']

/**
 * Introducción a la colección (copy provisional = propuesta editorial, NO texto oficial de marca)
 * + índice vivo de las 8 prendas, enlazado a sus salas.
 */
/** En modo presentación (ver src/lib/mode.ts) el titular, el índice y el estado cambian: las ocho prendas están a la vista, sin cuentas ni «próximamente». */
/** `variant="flow"` (solo el flujo experimental): índice 4×2 en escritorio y arranque más cercano al umbral. Por defecto, la landing V2.5 intacta. */
export function Collection({ variant = 'default' }: { variant?: 'default' | 'flow' }) {
  const root = useRef<HTMLElement>(null)
  const reveals = useAllReveals(officialGarments)
  const count = officialGarments.filter((g) => reveals[g.id].state === 'revealed').length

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

  // V2.5 · Descubrimiento: las ocho ventanas (misma rejilla que el índice del hero) se abren con el scroll, de izquierda
  // a derecha. Solo las reveladas muestran prenda; las selladas son una ventana abstracta sin imagen ni silueta.
  // Sin movimiento (o sin JS) todas quedan abiertas: el estado inicial vive en GSAP, no en CSS.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(el)
      const wins = q('[data-win]')
      const imgs = q('[data-win] img')
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: q('[data-index]')[0], start: 'top 94%', end: 'top 38%', scrub: 0.5, invalidateOnRefresh: true },
      })
      tl.fromTo(wins, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, stagger: 0.075, ease: 'power2.out' }, 0)
      if (imgs.length) tl.fromTo(imgs, { yPercent: 9, scale: 1.12 }, { yPercent: 0, scale: 1, duration: 0.7, stagger: 0.075, ease: 'power2.out' }, 0.05)
      tl.fromTo(q('[data-meta]'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.075 }, 0.35)
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="coleccion" className={variant === 'flow' ? `${styles.section} ${styles.flow}` : styles.section} aria-labelledby="coleccion-title">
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
        {IS_PRESENTATION ? (
          <span className={styles.line} data-line style={{ '--d': 2 } as React.CSSProperties}>
            <span>Una colección.</span>
          </span>
        ) : (
          <>
            <span className={styles.line} data-line style={{ '--d': 2 } as React.CSSProperties}>
              <span>
                {WORDS[count]} {count === 1 ? 'está' : 'están'} a la vista.
              </span>
            </span>
            <span className={styles.line} data-line style={{ '--d': 3 } as React.CSSProperties}>
              <span>El resto llega con fecha.</span>
            </span>
          </>
        )}
      </h2>
      <p className={styles.lede}>
        {BRAND}.{' '}
        {IS_PRESENTATION
          ? 'Elige una prenda para ver su frente, su espalda y su ficha técnica.'
          : 'Cada prenda se revela por separado; entra en cada una para ver su frente, su espalda y su ficha.'}
      </p>

      <ol className={styles.index} data-index data-presentation={IS_PRESENTATION || undefined} aria-label="Catálogo de prendas">
        {officialGarments.map((g, i) => {
          const r = reveals[g.id]
          const { days, hours } = splitRemaining(r.remainingMs)
          const status =
            IS_PRESENTATION
              ? `${g.fit === 'Mesh' ? 'Mesh femenina' : g.fit} · ${g.fabric.name}`
              : r.state === 'revealed'
                ? 'Revelada'
                : r.state === 'soon'
                  ? 'Próximamente'
                  : r.intense
                    ? `${String(days * 24 + hours).padStart(2, '0')} h`
                    : `${days} d ${hours} h`
          return (
            <li key={g.id} data-state={r.state} data-line style={{ '--d': 4 + i * 0.4 } as React.CSSProperties}>
              <a href={`#prenda-${g.id}`}>
                <span className={styles.win} data-win aria-hidden="true" style={IS_PRESENTATION ? ({ '--panel': g.theme.bg } as React.CSSProperties) : undefined}>
                  {r.state === 'revealed' && g.views && (
                    <span className={styles.zoom}>
                    <Image src={IS_PRESENTATION ? g.views.front.src : g.views.back.src} alt="" width={IS_PRESENTATION ? g.views.front.width : g.views.back.width} height={IS_PRESENTATION ? g.views.front.height : g.views.back.height} sizes={variant === 'flow' ? '(min-width: 700px) 22vw, 44vw' : '(min-width: 900px) 12vw, 44vw'} loading="lazy" draggable={false} />
                    </span>
                  )}
                </span>
                <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.name} data-meta>{r.state === 'revealed' ? g.name : g.teaser}</span>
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
