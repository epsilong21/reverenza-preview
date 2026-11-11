'use client'
import { useEffect, useRef, useState } from 'react'
import { products, type Product } from '@/data/products'
import { getGsap } from '@/lib/gsap'
import { useReveal } from '@/lib/useReveal'
import { BoardArt } from './BoardArt'
import { Countdown } from './Countdown'
import styles from './Room.module.css'

/**
 * Sala de producto (plantilla para las demás). Estados:
 *  - revealed: apertura cinematográfica (rendija → tabla) guiada por el scroll (GSAP ScrollTrigger).
 *  - countdown / soon: silueta + contador; el scroll NO toca el tiempo.
 *  - transición en vivo locked → revealed: telón + destello (una sola vez).
 */
export function Room({ product }: { product: Product }) {
  const reveal = useReveal(product)
  const revealed = reveal.state === 'revealed'
  const wrap = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const info = useRef<HTMLDivElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const wasRevealed = useRef(revealed)
  const [unlocking, setUnlocking] = useState(false)

  const index = products.findIndex((p) => p.id === product.id) + 1
  const ratio = product.image.width / product.image.height

  // Transición en vivo: la pieza estaba bloqueada con la página abierta y llega su fecha.
  useEffect(() => {
    if (revealed && !wasRevealed.current) setUnlocking(true)
    wasRevealed.current = revealed
  }, [revealed])

  useEffect(() => {
    if (!unlocking || !curtain.current) return
    const { gsap } = getGsap()
    const halves = curtain.current.querySelectorAll('i')
    const flash = curtain.current.querySelector('b')
    const tl = gsap.timeline({
      onComplete: () => {
        setUnlocking(false)
        // Si el visitante está viendo la sala, un único desplazamiento suave abre la tabla
        // (el scrub la deja en la rendija inicial hasta que se haga scroll).
        const el = wrap.current
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const rect = el.getBoundingClientRect()
        const inView = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5
        const target = window.scrollY + rect.top + 0.42 * (el.offsetHeight - window.innerHeight)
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
  }, [unlocking])

  // Apertura guiada por scroll (solo revelado y sin movimiento reducido).
  useEffect(() => {
    if (!revealed || !wrap.current) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const letterEls = title.current?.querySelectorAll('[data-l]') ?? []
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: wrap.current, start: 'top top', end: 'bottom bottom', scrub: 0.7 },
      })
      tl.fromTo(frame.current, { clipPath: 'inset(47% 0% 47% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power3.inOut', duration: 0.3 }, 0)
        .fromTo(inner.current, { scale: 1.45 }, { scale: 1, ease: 'power2.out', duration: 0.5 }, 0)
        .fromTo(letterEls, { yPercent: 115 }, { yPercent: 0, ease: 'power3.out', duration: 0.22, stagger: 0.04 }, 0.18)
        .fromTo(info.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.2 }, 0.42)
        .to(frame.current, { rotate: -1.2, duration: 0.4 }, 0.6)
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [revealed])

  const themeVars = {
    '--bg': product.theme.bg,
    '--fg': product.theme.fg,
    '--accent': product.theme.accent,
    '--ratio': ratio,
  } as React.CSSProperties
  const letters = product.name.toUpperCase().split('')

  return (
    <section
      ref={wrap}
      id={`pieza-${product.id}`}
      className={`${styles.room} ${revealed ? styles.isRevealed : styles.isLocked}`}
      style={themeVars}
      aria-labelledby={`${product.id}-title`}
    >
      <div className={styles.stage}>
        <div className={styles.glow} aria-hidden="true" />

        <p className={styles.kicker}>
          <span>
            Pieza {String(index).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
          </span>
          <span>{revealed ? 'Revelada' : reveal.state === 'soon' ? 'Próximamente' : 'Próxima revelación'}</span>
        </p>

        {revealed ? (
          <h2 id={`${product.id}-title`} ref={title} className={styles.title} aria-label={product.name}>
            {letters.map((c, i) => (
              <span key={i} className={styles.mask} aria-hidden="true">
                <span data-l className={styles.letter}>
                  {c === ' ' ? ' ' : c}
                </span>
              </span>
            ))}
          </h2>
        ) : (
          <h2 id={`${product.id}-title`} className={styles.title} aria-label={product.teaser}>
            <span aria-hidden="true">{product.teaser.toUpperCase()}</span>
          </h2>
        )}

        <div ref={frame} className={styles.frame}>
          <div className={styles.art}>
            <div ref={inner} className={styles.inner}>
              <BoardArt product={product} revealed={revealed} sizes="(min-width: 900px) 94vw, 40vw" label={product.teaser} />
            </div>
          </div>
        </div>

        {revealed ? (
          <div ref={info} className={styles.info}>
            <p className={styles.tagline}>{product.tagline}</p>
            <dl className={styles.facts}>
              <div>
                <dt>Colección</dt>
                <dd>Drop 01</dd>
              </div>
              <div>
                <dt>Formato</dt>
                <dd>Tabla de skate</dd>
              </div>
              <div>
                <dt>Disponibilidad</dt>
                <dd>Por anunciar</dd>
              </div>
            </dl>
            {product.image.prototype && <p className={styles.proto}>Imagen de prototipo · recurso provisional</p>}
          </div>
        ) : (
          <div className={styles.locked}>
            <p className={styles.lockedTitle}>{reveal.state === 'soon' ? 'Próximamente' : 'Próxima revelación'}</p>
            <p className={styles.lockedCopy}>Una nueva pieza está por descubrirse.</p>
            {reveal.state === 'countdown' && reveal.revealAtMs !== null ? (
              <Countdown remainingMs={reveal.remainingMs} revealAtMs={reveal.revealAtMs} intense={reveal.intense} />
            ) : (
              <p className={styles.tba}>Fecha por confirmar</p>
            )}
            <p className={styles.lockedCopy}>Regresa cuando termine la cuenta regresiva.</p>
          </div>
        )}

        {unlocking && (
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
