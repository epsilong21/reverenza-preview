'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { garments, type Garment, OFFICIAL_TOTAL } from '@/data/garments'
import { REVEAL_CLIP } from '@/lib/effects'
import { getGsap } from '@/lib/gsap'
import styles from './GarmentRoom.module.css'

/**
 * Sala de prenda REVELADA. Una sola arquitectura para las 8 prendas; cada una varía por datos:
 * layout (center | left | right), efecto de apertura (aperture | curtain | iris | diagonal) y tema.
 * El scroll abre la prenda y cruza de la vista delantera a la posterior; el botón hace lo mismo sin scroll.
 */
export function RevealedRoom({ garment, liveUnlock, onUnlockDone }: { garment: Garment; liveUnlock: boolean; onUnlockDone: () => void }) {
  const wrap = useRef<HTMLElement>(null)
  const clip = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const info = useRef<HTMLDivElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<'front' | 'back'>('front')
  const [flipTouched, setFlipTouched] = useState(false)

  const index = garments.findIndex((g) => g.id === garment.id) + 1
  const { front, back } = garment.views
  const words = garment.name.toUpperCase().split(' ')
  const len = garment.name.length
  const fx = REVEAL_CLIP[garment.presentation.effect]

  // Apertura + cruce delantero→posterior guiados por el scroll (solo con movimiento permitido y altura suficiente).
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 561px)', () => {
      const letters = title.current?.querySelectorAll('[data-l]') ?? []
      let side: 'front' | 'back' = 'front'
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          onUpdate: (self) => {
            const s = self.progress > 0.66 ? 'back' : 'front'
            if (s !== side) {
              side = s
              setView(s)
            }
          },
        },
      })
      tl.fromTo(clip.current, { clipPath: fx.from }, { clipPath: fx.to, ease: fx.ease, duration: 0.3 }, 0)
        .fromTo(inner.current, { scale: 1.4 }, { scale: 1, ease: 'power2.out', duration: 0.5 }, 0)
        .fromTo(letters, { yPercent: 118 }, { yPercent: 0, ease: 'power3.out', duration: 0.22, stagger: 0.03 }, 0.06)
        .fromTo(info.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18 }, 0.3)
        .to(inner.current, { rotate: garment.presentation.layout === 'left' ? 1.5 : -1.5, duration: 0.5 }, 0.5)
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [fx, garment.presentation.layout])

  // Desbloqueo en vivo: telón + destello, y una apertura suave si el visitante está viendo la sala.
  useEffect(() => {
    if (!liveUnlock || !curtain.current) return
    const { gsap } = getGsap()
    const halves = curtain.current.querySelectorAll('i')
    const flash = curtain.current.querySelector('b')
    const tl = gsap.timeline({
      onComplete: () => {
        onUnlockDone()
        const el = wrap.current
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const rect = el.getBoundingClientRect()
        const inView = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5
        const target = window.scrollY + rect.top + 0.3 * (el.offsetHeight - window.innerHeight)
        if (inView && window.scrollY < target) window.scrollTo({ top: target, behavior: 'smooth' })
      },
    })
    tl.set(halves, { scaleY: 1 })
      .set(flash, { opacity: 0 })
      .to(flash, { opacity: 1, duration: 0.35, ease: 'power2.in' })
      .to(flash, { opacity: 0, duration: 0.9, ease: 'power2.out' }, '>')
      .to(halves, { scaleY: 0, duration: 1.1, ease: 'expo.inOut' }, '<0.1')
    return () => {
      tl.kill()
    }
  }, [liveUnlock, onUnlockDone])

  const themeVars = {
    '--bg': garment.theme.bg,
    '--fg': garment.theme.fg,
    '--accent': garment.theme.accent,
    '--len': len,
    '--ratio': front.width / front.height,
  } as React.CSSProperties

  return (
    <section
      ref={wrap}
      id={`prenda-${garment.id}`}
      className={`${styles.room} ${styles.revealed}`}
      data-layout={garment.presentation.layout}
      data-effect={garment.presentation.effect}
      style={themeVars}
      aria-labelledby={`${garment.id}-title`}
    >
      <div className={styles.stage}>
        <div className={styles.glow} aria-hidden="true" />

        <p className={styles.kicker}>
          <span>
            Prenda {String(index).padStart(2, '0')} / {String(OFFICIAL_TOTAL).padStart(2, '0')}
          </span>
          <span>{garment.type}</span>
        </p>

        <h2 id={`${garment.id}-title`} ref={title} className={styles.title} aria-label={garment.name}>
          {words.map((w, wi) => (
            <span key={wi} className={styles.word} aria-hidden="true">
              {[...w].map((c, i) => (
                <span key={i} className={styles.mask}>
                  <span data-l className={styles.letter}>
                    {c}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h2>

        <div className={styles.figure}>
          <div ref={clip} className={styles.clip}>
            <div ref={inner} className={styles.inner}>
              <div className={styles.views} data-view={view} style={{ aspectRatio: `${front.width} / ${front.height}` }}>
                <Image
                  className={`${styles.shot} ${styles.shotFront}`}
                  src={front.src}
                  alt={`${garment.type} ${garment.name}, vista delantera (mockup provisional)`}
                  width={front.width}
                  height={front.height}
                  sizes="(min-width: 900px) 46vw, 80vw"
                  priority={index === 1}
                  draggable={false}
                />
                <Image
                  className={`${styles.shot} ${styles.shotBack}`}
                  src={back.src}
                  alt={`${garment.type} ${garment.name}, vista posterior (mockup provisional)`}
                  width={back.width}
                  height={back.height}
                  sizes="(min-width: 900px) 46vw, 80vw"
                  draggable={false}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            className={styles.flip}
            aria-pressed={view === 'back'}
            onClick={() => {
              setFlipTouched(true)
              setView((v) => (v === 'front' ? 'back' : 'front'))
            }}
          >
            {view === 'front' ? 'Ver espalda' : 'Ver frente'}
            <span className="sr-only">{flipTouched ? '' : ' de la prenda'}</span>
          </button>
        </div>

        <div ref={info} className={styles.info}>
          <dl className={styles.facts}>
            <div>
              <dt>Tela y color</dt>
              <dd>
                <span className={styles.swatch} style={{ background: garment.fabric.color }} aria-hidden="true" />
                {garment.fabric.name}
              </dd>
            </div>
            <div>
              <dt>Corte</dt>
              <dd>{garment.fit}</dd>
            </div>
            <div className={styles.factWide}>
              <dt>Estampado</dt>
              <dd>
                {view === 'front' ? garment.print.front : (garment.print.back ?? garment.print.front)}
                <span className={styles.printSide}> · {view === 'front' ? 'delantero' : 'posterior'}</span>
              </dd>
            </div>
          </dl>
          <details className={styles.sheet}>
            <summary>Ficha técnica</summary>
            <ul>
              {garment.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
              {garment.print.sleeve && <li>Estampado en manga (MSTO)</li>}
            </ul>
            <p className={styles.proto}>Mockup provisional de la ficha técnica · no es fotografía final</p>
          </details>
        </div>

        {liveUnlock && (
          <div ref={curtain} className={styles.curtain} aria-hidden="true">
            <i />
            <i />
            <b />
          </div>
        )}
      </div>
    </section>
  )
}
