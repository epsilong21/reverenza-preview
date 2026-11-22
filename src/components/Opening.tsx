'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import styles from './Opening.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const A = `${BP}/reverenza/assets`
const E = `${BP}/editions-study`
const BLAKE_IMG = { src: `${A}/blake-ancient/front-trim.webp`, w: 1288, h: 1342 }
const CRUCI_IMG = { src: `${A}/crucifixion/front-trim.webp`, w: 1280, h: 1380 }
const BOARDS = [
  { id: 'blake', name: 'Blake', src: `${BP}/prototype/blake.webp`, w: 912, h: 225 },
  { id: 'bacon', name: 'Bacon', src: `${BP}/prototype/bacon.webp`, w: 846, h: 210 },
  { id: 'medusa', name: 'Medusa', src: `${BP}/prototype/medusa.webp`, w: 880, h: 212 },
  { id: 'basquiat', name: 'Basquiat', src: `${BP}/prototype/basquiat.webp`, w: 928, h: 221 },
]
const ACTS = 3
const BOARD_POS = [
  { x: -19, y: -20, r: -10, s: 0.9 },
  { x: 17, y: -5, r: -7, s: 1.08 },
  { x: -7, y: 14, r: -11, s: 1.02 },
  { x: 24, y: 30, r: -6, s: 0.94 },
]
const BOARD_POS_MOB = [
  { x: -7, y: -30, r: -8, s: 0.92 },
  { x: 8, y: -16, r: -5, s: 1.04 },
  { x: -6, y: -2, r: -9, s: 1 },
  { x: 7, y: 12, r: -5, s: 0.94 },
]

export interface OpeningProps {
  cta?: { href: string; label: string }
  sealed?: { blake?: string; cruci?: string }
}

export function Opening({ cta, sealed }: OpeningProps) {
  const root = useRef<HTMLElement>(null)
  const [act, setAct] = useState(0)
  const actRef = useRef(0)
  const busyRef = useRef(false)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const [live, setLive] = useState(true)

  const showBlake = !sealed?.blake
  const showCruci = !sealed?.cruci

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap } = getGsap()
    const q = gsap.utils.selector(el)

    gsap.set(q('[data-sky-a]'), { opacity: 1, scale: 1.12 })
    gsap.set(q('[data-sky-b]'), { opacity: 0, scale: 1.4 })
    gsap.set(q('[data-fg-a]'), { opacity: 1, yPercent: 0 })
    gsap.set(q('[data-orb]'), { opacity: 1, scale: 1 })
    gsap.set(q('[data-title]'), { opacity: 1, yPercent: 0 })
    gsap.set(q('[data-light]'), { opacity: 0.25 })
    gsap.set(q('[data-g]'), { xPercent: -50 })
    gsap.set(q('[data-g="blake"]'), { x: 0, y: 0, scale: 1 })
    gsap.set(q('[data-g="cruci"]'), { y: '-140svh' })
    gsap.set(q('[data-board]'), { opacity: 0, xPercent: -50, yPercent: -50 })
    gsap.set(q('[data-ui="0"]'), { opacity: 1 })
    gsap.set(q('[data-ui="1"]'), { opacity: 0 })
    gsap.set(q('[data-ui="2"]'), { opacity: 0 })

    el.dataset.active = 'true'
    return () => { delete el.dataset.active }
  }, [])

  const goTo = useCallback((target: number) => {
    const el = root.current
    if (!el || target < 0 || target >= ACTS || target === actRef.current || busyRef.current) return

    busyRef.current = true
    actRef.current = target
    setAct(target)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { gsap } = getGsap()
    const q = gsap.utils.selector(el)
    const mob = window.innerWidth < 700 || window.innerHeight > window.innerWidth
    const pos = mob ? BOARD_POS_MOB : BOARD_POS
    const dur = reduced ? 0 : 0.8

    if (tlRef.current) { tlRef.current.kill(); tlRef.current = null }

    const tl = gsap.timeline({
      onComplete: () => { busyRef.current = false; tlRef.current = null },
      defaults: { ease: 'power2.inOut', overwrite: true },
    })
    tlRef.current = tl

    // Sky A + foreground + orb + title + light → visible only in act 0
    tl.to(q('[data-sky-a]'), { opacity: target === 0 ? 1 : 0, scale: target === 0 ? 1.12 : 1.8, duration: dur }, 0)
    tl.to(q('[data-fg-a]'), { opacity: target === 0 ? 1 : 0, yPercent: target === 0 ? 0 : 20, duration: dur * 0.7 }, 0)
    tl.to(q('[data-orb]'), { opacity: target === 0 ? 1 : 0, scale: target === 0 ? 1 : 4, duration: dur * 0.85 }, 0)
    tl.to(q('[data-title]'), { opacity: target === 0 ? 1 : 0, yPercent: target === 0 ? 0 : -10, duration: dur * 0.7 }, 0)
    tl.to(q('[data-light]'), { opacity: target === 0 ? 0.25 : 0, duration: dur * 0.5 }, 0)

    // Sky B → visible in acts 1 and 2 (darker in act 2)
    tl.to(q('[data-sky-b]'), {
      opacity: target > 0 ? 1 : 0,
      scale: target === 2 ? 1.3 : target === 1 ? 1.1 : 1.4,
      filter: target === 2 ? 'brightness(0.82)' : 'brightness(1)',
      duration: dur, delay: reduced ? 0 : 0.1,
    }, 0)

    // Blake: centered in act 0, corner in act 1, hidden in act 2
    if (target === 0) {
      tl.to(q('[data-g="blake"]'), { x: 0, y: 0, scale: 1, duration: dur }, 0)
    } else if (target === 1) {
      tl.to(q('[data-g="blake"]'), {
        x: mob ? '-28vw' : '-38vw', y: mob ? '-24svh' : '5svh', scale: mob ? 0.6 : 0.65,
        duration: dur,
      }, 0)
    } else {
      tl.to(q('[data-g="blake"]'), { y: '-140svh', duration: dur * 0.6, ease: 'power2.in' }, 0)
    }

    // Crucifixion: hidden in act 0, centered in act 1, hidden in act 2
    tl.to(q('[data-g="cruci"]'), {
      y: target === 1 ? 0 : '-140svh',
      duration: dur * 0.75,
      ease: target === 1 ? 'power3.out' : 'power2.in',
      delay: reduced ? 0 : (target === 1 ? 0.15 : 0),
    }, 0)

    // Boards: visible only in act 2
    BOARDS.forEach((_, i) => {
      const p = pos[i]
      if (target === 2) {
        tl.to(q(`[data-board="${i}"]`), {
          opacity: 1, x: `${p.x}vw`, y: `${p.y}svh`, rotate: p.r, scale: p.s,
          duration: dur * 0.75, ease: 'power3.out',
          delay: reduced ? 0 : 0.2 + i * 0.05,
        }, 0)
      } else {
        tl.to(q(`[data-board="${i}"]`), {
          opacity: 0, x: `${i % 2 ? 60 : -60}vw`,
          duration: dur * 0.5, ease: 'power2.in',
        }, 0)
      }
    })

    // UI captions
    tl.to(q('[data-ui="0"]'), { opacity: target === 0 ? 1 : 0, duration: dur * 0.4, delay: reduced ? 0 : (target === 0 ? 0.3 : 0) }, 0)
    tl.to(q('[data-ui="1"]'), { opacity: target === 1 ? 1 : 0, duration: dur * 0.4, delay: reduced ? 0 : (target === 1 ? 0.3 : 0) }, 0)
    tl.to(q('[data-ui="2"]'), { opacity: target === 2 ? 1 : 0, duration: dur * 0.4, delay: reduced ? 0 : (target === 2 ? 0.3 : 0) }, 0)
  }, [sealed])

  useEffect(() => {
    const el = root.current
    if (!el) return
    let inView = true
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting }, { threshold: 0.3 })
    io.observe(el)
    const handler = (e: KeyboardEvent) => {
      if (!inView) return
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(actRef.current + 1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(actRef.current - 1) }
    }
    window.addEventListener('keydown', handler)
    return () => { window.removeEventListener('keydown', handler); io.disconnect() }
  }, [goTo])

  const capBlake = showBlake
    ? <><b>I</b> Blake Ancient <span>Candem · negro lavado · oversize</span></>
    : <><b>I</b> {sealed?.blake}</>
  const capCruci = showCruci
    ? <><b>II</b> Crucifixion <span>Suiza · crudo · oversize</span></>
    : <><b>II</b> {sealed?.cruci}</>

  return (
    <section ref={root} className={styles.root} data-act={act} data-live={live} aria-label="Apertura: REVERENZA">
      <div className={styles.stage}>
        <div className={styles.skyB} data-sky-b aria-hidden="true">
          <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" draggable={false} className={styles.paint} />
        </div>
        <div className={styles.skyA} data-sky-a aria-hidden="true">
          <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" priority draggable={false} className={styles.paint} />
          <Image src={`${E}/sky-a-fill.webp`} alt="" fill sizes="100vw" priority draggable={false} className={styles.paint} />
        </div>
        <div className={styles.orb} data-orb aria-hidden="true">
          <Image src={`${E}/orb.webp`} alt="" width={900} height={1177} priority draggable={false} className={styles.orbImg} />
        </div>
        <div className={styles.fgA} data-fg-a aria-hidden="true">
          <Image src={`${E}/fg-a.webp`} alt="" fill sizes="100vw" priority draggable={false} className={styles.paint} />
        </div>
        <div className={styles.shade} aria-hidden="true" />
        <div className={styles.scrim} aria-hidden="true" />
        <div className={styles.light} data-light aria-hidden="true" />

        <div className={styles.titleWrap}>
          <h1 className={styles.title} data-title>REVERENZA</h1>
        </div>

        <div className={styles.g} data-g="blake" style={{ '--ar': BLAKE_IMG.w / BLAKE_IMG.h } as CSSProperties}>
          <span className={styles.cord} aria-hidden="true" />
          <span className={styles.ring} aria-hidden="true" />
          {showBlake && (
            <Image className={styles.tee} src={BLAKE_IMG.src} width={BLAKE_IMG.w} height={BLAKE_IMG.h} priority draggable={false} alt="Camiseta Blake Ancient, vista frontal (mockup provisional)" />
          )}
        </div>
        <div className={styles.g} data-g="cruci" style={{ '--ar': CRUCI_IMG.w / CRUCI_IMG.h } as CSSProperties}>
          <span className={styles.cord} aria-hidden="true" />
          <span className={styles.ring} aria-hidden="true" />
          {showCruci && (
            <Image className={styles.tee} src={CRUCI_IMG.src} width={CRUCI_IMG.w} height={CRUCI_IMG.h} priority draggable={false} alt="Camiseta Crucifixion, vista frontal (mockup provisional)" />
          )}
        </div>

        {BOARDS.map((b, i) => (
          <div key={b.id} className={styles.board} data-board={i}>
            <Image className={styles.boardImg} src={b.src} width={b.w} height={b.h} alt={`Tabla ${b.name} (provisional)`} draggable={false} />
          </div>
        ))}

        <div className={styles.ui} data-ui="0">
          <p className={styles.cap}>{capBlake}</p>
        </div>
        <div className={`${styles.ui} ${styles.uiTwo}`} data-ui="1">
          <p className={styles.cap}>{capBlake}</p>
          <p className={styles.cap}>{capCruci}</p>
        </div>
        <div className={`${styles.ui} ${styles.uiThree}`} data-ui="2">
          <p className={styles.kicker}>Complementos · MNFSTO ART DEPT</p>
          <p className={styles.closing}>Cuatro tablas.<br /><em>Nueve prendas.</em></p>
          {cta && <a href={cta.href} className={styles.cta}>{cta.label}</a>}
        </div>

        <nav className={styles.nav} aria-label="Navegación de la apertura">
          <button className={styles.prev} onClick={() => goTo(act - 1)} disabled={act === 0} aria-label="Escena anterior">
            <span aria-hidden="true">‹</span>
          </button>
          <div className={styles.dots} role="tablist" aria-label="Escenas">
            {Array.from({ length: ACTS }, (_, i) => (
              <button key={i} className={styles.dot} role="tab" aria-selected={i === act} aria-label={`Escena ${i + 1}`} onClick={() => goTo(i)} />
            ))}
          </div>
          <button className={styles.next} onClick={() => goTo(act + 1)} disabled={act === ACTS - 1} aria-label="Escena siguiente">
            <span aria-hidden="true">›</span>
          </button>
        </nav>
      </div>

      {/* Fallback estático (sin JS) */}
      <div className={styles.fallback}>
        <article className={styles.sec}>
          <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" className={styles.paint} />
          <Image src={`${E}/orb.webp`} alt="" width={900} height={1177} className={styles.fbOrb} />
          <h1 className={styles.fbTitle}>REVERENZA</h1>
          {showBlake && (
            <Image className={styles.fbTee} src={BLAKE_IMG.src} width={BLAKE_IMG.w} height={BLAKE_IMG.h} alt="Camiseta Blake Ancient (mockup provisional)" />
          )}
          <p className={`${styles.cap} ${styles.fbCap}`}>{capBlake}</p>
        </article>
        <article className={styles.sec}>
          <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.paint} />
          {showCruci && (
            <Image className={styles.fbTee} src={CRUCI_IMG.src} width={CRUCI_IMG.w} height={CRUCI_IMG.h} alt="Camiseta Crucifixion (mockup provisional)" />
          )}
          <p className={`${styles.cap} ${styles.fbCap}`}>{capCruci}</p>
        </article>
        <article className={styles.sec}>
          <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.paint} />
          <div className={styles.fbBoards}>
            {BOARDS.map((b) => (
              <Image key={b.id} src={b.src} width={b.w} height={b.h} alt={`Tabla ${b.name} (provisional)`} />
            ))}
          </div>
          <p className={`${styles.cap} ${styles.fbCap}`}>Cuatro tablas. <span>Nueve prendas.</span></p>
          {cta && <a href={cta.href} className={styles.ctaStatic}>{cta.label}</a>}
        </article>
      </div>
    </section>
  )
}
