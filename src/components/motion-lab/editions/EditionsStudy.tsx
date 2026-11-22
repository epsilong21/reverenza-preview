'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import { useInView } from '../useInView'
import { CREDIT } from './credits'
import styles from './EditionsStudy.module.css'

/**
 * EDITIONS STUDY — estudio de escena inspirado en el lenguaje de Shopify Editions (escenografía pictórica + objetos
 * contemporáneos + cámara + paralaje). Capas de MANIFESTO combinadas con fotografías de frescos (Tiepolo, CC BY-SA 4.0) y una lámina de Blake (dominio público)
 * (Tiepolo, Blake; ver docs/editions-study.md). No se usa ningún recurso de Shopify.
 *
 * Mundo: estamos mirando un techo pintado. Las prendas CUELGAN de él con un cable. La cámara empuja hacia el orbe de Blake,
 * lo atraviesa (destello) y emerge en otro cielo donde cuelgan Blake (lejos) y Crucifixion (cerca). Después las cuerdas se recogen
 * y cuatro tablas cruzan el cielo en distintos planos.
 */
const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === '1'
const A = `${BP}/reverenza/assets`
const E = `${BP}/editions-study`
const BLAKE = { src: `${A}/blake-ancient/front-trim.webp`, w: 1288, h: 1342 }
const CRUCI = { src: `${A}/crucifixion/front-trim.webp`, w: 1280, h: 1380 }
const BOARDS = [
  { id: 'blake', name: 'Blake', src: `${BP}/prototype/blake.webp`, w: 912, h: 225 },
  { id: 'bacon', name: 'Bacon', src: `${BP}/prototype/bacon.webp`, w: 846, h: 210 },
  { id: 'medusa', name: 'Medusa', src: `${BP}/prototype/medusa.webp`, w: 880, h: 212 },
  { id: 'basquiat', name: 'Basquiat', src: `${BP}/prototype/basquiat.webp`, w: 928, h: 221 },
]
const SCRUB_DESK = '(min-width: 700px) and (min-aspect-ratio: 1/1) and (min-height: 480px) and (prefers-reduced-motion: no-preference)'
/** composición vertical: móviles y cualquier pantalla más alta que ancha (p. ej. tableta en vertical) */
const SCRUB_MOB = '(min-height: 480px) and ((max-width: 699px) or (max-aspect-ratio: 1/1)) and (prefers-reduced-motion: no-preference)'

/**
 * Colocación final de cada tabla (centro de la escena = 0). x en vw, y en svh.
 * Las cuatro comparten una misma inclinación general (como si las moviera el mismo viento) y solo difieren unos grados;
 * la inclinación 3D (rx, ry) es mínima: son vistas cenitales planas y no se les inventa grosor ni perspectiva fuerte.
 * `d` = profundidad 0 (lejos) … 1 (cerca): decide escala, sombra y brillo; `par` = deriva horizontal final en vw (paralaje).
 */
const BOARD_POS = {
  desk: [
    { x: -19, y: -27, r: -10, s: 0.9, rx: 4, ry: -3, d: 0.1, par: -1.4 },
    { x: 17, y: -12, r: -7, s: 1.08, rx: -3, ry: 4, d: 1, par: 2.6 },
    { x: -7, y: 10, r: -11, s: 1.02, rx: 3, ry: 3, d: 0.75, par: 1.6 },
    { x: 24, y: 29, r: -6, s: 0.94, rx: -4, ry: -3, d: 0.3, par: -0.8 },
  ],
  mob: [
    { x: -7, y: -35, r: -8, s: 0.92, rx: 3, ry: -2, d: 0.1, par: -1 },
    { x: 8, y: -22, r: -5, s: 1.04, rx: -2, ry: 3, d: 1, par: 1.6 },
    { x: -6, y: -8, r: -9, s: 1, rx: 2, ry: 2, d: 0.75, par: 1 },
    { x: 7, y: 6, r: -5, s: 0.94, rx: -3, ry: -2, d: 0.3, par: -0.6 },
  ],
}

export interface EditionsStudyProps {
  onProgress?: (p: number) => void
  /**
   * Dentro de la landing completa (ruta reverenza-flow): sin la cabecera propia (la Nav ya la ofrece), sin «← Motion Lab»
   * y con el título de la alternativa estática como h1. El timeline no cambia.
   */
  embedded?: boolean
  /** Enlace de salida de la última escena (sustituye a «← Motion Lab» cuando está embebida). */
  cta?: { href: string; label: string }
  /**
   * Prendas colgadas que todavía NO están reveladas: no se dibuja su imagen (ni su nombre); el valor es el texto neutro
   * (`teaser`) que se muestra en su lugar. Si no se indica, se dibujan (comportamiento del estudio).
   */
  sealed?: { blake?: string; cruci?: string }
}

export function EditionsStudy({ onProgress, embedded = false, cta, sealed }: EditionsStudyProps) {
  const root = useRef<HTMLElement>(null)
  const live = useInView(root)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add({ desk: SCRUB_DESK, mob: SCRUB_MOB }, (ctx) => {
      const mob = !!ctx.conditions?.mob
      el.dataset.scrub = 'true'
      const q = gsap.utils.selector(el)
      const pos = mob ? BOARD_POS.mob : BOARD_POS.desk

      // Estados iniciales (también en CSS para el caso de refresh de ScrollTrigger)
      gsap.set(q('[data-g]'), { xPercent: -50 })
      gsap.set(q('[data-board]'), { xPercent: -50, yPercent: -50, transformPerspective: 1500 })

      let idle = 0
      const swing = q('[data-sway]').map((s: Element) => gsap.quickTo(s, '--sv', { duration: 0.9, ease: 'power3.out' }))

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
          // `data-late`: la última escena ya es visible → su enlace de salida es enfocable (antes está oculto, también al teclado)
          onRefresh: (self) => {
            el.dataset.late = self.progress > 0.88 ? 'true' : 'false'
          },
          onUpdate: (self) => {
            el.dataset.late = self.progress > 0.88 ? 'true' : 'false'
            onProgress?.(self.progress)
            // las prendas colgadas reaccionan a la cámara: al empujar el scroll se retrasan un poco (impulso corto) y vuelven al reposo
            const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2600) * (mob ? 0.8 : 1.1)
            swing.forEach((to) => to(v))
            window.clearTimeout(idle)
            idle = window.setTimeout(() => swing.forEach((to) => to(0)), 140)
          },
        },
      })

      /* ── ESCENA 1 · profundidad por planos (0 – .30) ───────────────────────────────────────────────────────
         Una sola cámara que empuja hacia el orbe. Cada plano recorre una distancia distinta (más lejos = menos):
           cielo (lejano)  <  orbe (intermedio)  <  cornisa y figuras (cercano, con deriva lateral)  <  camiseta (lo más próximo).
         En p=.30 todos los planos están EXACTAMENTE donde los dejaba V1.1 (salvo la deriva lateral y un 5 % de escala en la camiseta),
         así la transición entre cielos arranca igual. El parche `sky-a-fill` evita figuras gemelas entre cielo y primer plano. */
      // cielo: el plano más lento (casi quieto); el parche de nubes viaja dentro del mismo contenedor
      tl.fromTo(q('[data-sky-a]'), { scale: 1.12, xPercent: 0 }, { scale: 1.16, xPercent: -1.6, duration: 0.3 }, 0)
        .fromTo(q('[data-orb]'), { opacity: 0, scale: 0.84 }, { opacity: 1, scale: 1, duration: 0.1, ease: 'power2.out' }, 0.01)
        // cornisa y figuras: entran subiendo mientras el cielo apenas se mueve (el paralaje más legible de la apertura)…
        .fromTo(q('[data-fg-a]'), { yPercent: 5, scale: 1 }, { yPercent: 0, duration: 0.14, ease: 'power2.out' }, 0)
        // …y después crecen más rápido que el cielo y derivan a un lado, como lo harían en un empuje de cámara
        .to(q('[data-fg-a]'), { scale: 1.1, yPercent: 3, duration: 0.16 }, 0.14)
        .to(q('[data-fg-a]'), { xPercent: mob ? -2 : -3.4, duration: 0.3 }, 0)
        // el título NO se anima al entrar: REVERENZA es legible completo desde el primer fotograma
        .fromTo(q('[data-g="blake"]'), { y: '-112svh' }, { y: 0, duration: 0.11, ease: 'power3.out' }, 0.02)
        .fromTo(q('[data-ui="s1"]'), { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.09)

      /* ── el acercamiento (0.12 – .30): el orbe pide la mirada, Blake gana presencia ───────────────────── */
      tl.to(q('[data-orb]'), { scale: 1.1, yPercent: -2, duration: 0.18 }, 0.12)
        .to(q('[data-title]'), { yPercent: -4, duration: 0.18 }, 0.12)
        // camiseta: el plano más cercano. Se desplaza más que todo lo demás, crece un poco, la luz cálida del orbe la alcanza y su sombra se alarga
        .to(
          q('[data-g="blake"]'),
          { y: mob ? '-1svh' : '-2svh', x: mob ? '-1vw' : '-1.4vw', scale: 1.04, rotate: -1, '--br': 1.06, '--sd': 1.35, duration: 0.18 },
          0.12,
        )
        // luz: un resplandor cálido sobre el orbe y un viñeteado suave que lleva la mirada hacia él; se apaga al empezar la transición
        .fromTo(q('[data-light]'), { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'power1.in' }, 0.1)
        .to(q('[data-light]'), { opacity: 0, duration: 0.1, ease: 'power1.out' }, 0.3)

      /* ── TRANSFORMACIÓN (.30 – .56): la cámara atraviesa el orbe y emerge en otro cielo ─────────────── */
      // Continuidad pictórica: el cielo B ya está DEBAJO del A desde .30; el orbe no se queda opaco, se DISUELVE desde su centro
      // (máscara radial `--h` que se abre) y deja ver el segundo cielo a través; el destello es solo un acento breve y localizado.
      tl.to(q('[data-ui="s1"]'), { opacity: 0, duration: 0.04 }, 0.3)
        // sin scale: escalar desde el centro recortaba el título por la izquierda
        .to(q('[data-title]'), { opacity: 0, yPercent: -9, duration: 0.07, ease: 'power1.in' }, 0.3)
        .fromTo(q('[data-sky-b]'), { opacity: 0, scale: 1.45 }, { opacity: 1, scale: 1.1, duration: 0.26, ease: 'power2.out' }, 0.3)
        .to(q('[data-orb]'), { scale: mob ? 7 : 8, yPercent: 0, duration: 0.2, ease: 'power1.in' }, 0.3)
        .to(q('[data-orb]'), { '--h': 26, duration: 0.15, ease: 'power1.in' }, 0.37)
        .to(q('[data-orb]'), { opacity: 0, duration: 0.05 }, 0.52)
        .to(q('[data-sky-a]'), { scale: 2.2, duration: 0.18, ease: 'power2.in' }, 0.3)
        .to(q('[data-sky-a]'), { opacity: 0, duration: 0.08 }, 0.4)
        .to(q('[data-fg-a]'), { yPercent: 38, scale: 1.7, duration: 0.17, ease: 'power2.in' }, 0.3)
        .to(q('[data-fg-a]'), { opacity: 0, duration: 0.06 }, 0.4)
        .to(q('[data-flash]'), { opacity: 0.5, duration: 0.03, ease: 'power2.out' }, 0.455)
        .to(q('[data-flash]'), { opacity: 0, duration: 0.06, ease: 'power1.out' }, 0.485)
        // Blake no desaparece: la cámara se desplaza y él queda en el plano lejano (más legible: menos desenfoque y sin oscurecer)
        .to(
          q('[data-g="blake"]'),
          mob
            ? { x: '-28vw', y: '-27svh', scale: 0.64, rotate: 0, '--bl': 0.8, '--br': 0.95, '--sd': 1, duration: 0.2, ease: 'power2.inOut' }
            : { x: '-41vw', y: '7svh', scale: 0.68, rotate: 0, '--bl': 0.9, '--br': 0.95, '--sd': 1, duration: 0.2, ease: 'power2.inOut' },
          0.36,
        )

      /* ── ESCENA 2 · Crucifixion desciende (.56 – .70) ─────────────────────────────────────────────────── */
      tl.fromTo(q('[data-g="cruci"]'), { y: '-115svh' }, { y: 0, duration: 0.12, ease: 'power3.out' }, 0.56)
        .fromTo(q('[data-ui="s2"] > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.05, stagger: 0.025 }, 0.63)
        .to(q('[data-sky-b]'), { scale: 1.18, xPercent: 1.4, duration: 0.2 }, 0.56)
        .to(q('[data-g="cruci"]'), { y: '-1.5svh', rotate: 0.6, duration: 0.14 }, 0.68)

      /* ── ESCENA 3 · las cuerdas se recogen y cuatro tablas cruzan el cielo (.80 – 1) ──────────────────── */
      tl.to(q('[data-ui="s2"] > *'), { opacity: 0, duration: 0.04, stagger: 0.01 }, 0.77)
        .to(q('[data-g="blake"]'), { y: '-135svh', duration: 0.07, ease: 'power2.in' }, 0.78)
        .to(q('[data-g="cruci"]'), { y: '-135svh', duration: 0.07, ease: 'power2.in' }, 0.8)
        .to(q('[data-sky-b]'), { scale: 1.3, xPercent: 3, filter: 'brightness(.82)', duration: 0.2 }, 0.8)
      BOARDS.forEach((_, i) => {
        const p = pos[i]
        const from = { x: `${i % 2 ? 78 : -78}vw`, y: `${p.y * 0.5}svh`, rotate: p.r + (i % 2 ? 38 : -38), rotationX: p.rx * 3, rotationY: p.ry * 3, scale: p.s * 0.7, opacity: 0 }
        tl.fromTo(
          q(`[data-board="${i}"]`),
          from,
          { x: `${p.x}vw`, y: `${p.y}svh`, rotate: p.r, rotationX: p.rx, rotationY: p.ry, scale: p.s, opacity: 1, duration: 0.08 + i * 0.008, ease: 'power3.out' },
          0.835 + i * 0.02,
        )
      })
      tl.fromTo(q('[data-ui="s3"] > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.05, stagger: 0.03 }, 0.9)
        // asentamiento final con paralaje: las cercanas derivan más que las lejanas (misma cámara)
        .to(q('[data-board]'), { x: (i: number) => `${pos[i].x + pos[i].par}vw`, y: (i: number) => `${pos[i].y - 1.2 - pos[i].d * 1.6}svh`, duration: 0.055, ease: 'sine.inOut' }, 0.945)
        .set({}, {}, 1)

      return () => {
        window.clearTimeout(idle)
        delete el.dataset.scrub
        delete el.dataset.late
      }
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [onProgress])

  const ar = (d: { w: number; h: number }) => ({ '--ar': d.w / d.h }) as CSSProperties
  const showBlake = sealed?.blake === undefined
  const showCruci = sealed?.cruci === undefined
  /** Pie de una prenda: revelada → nombre y ficha breve; sellada → solo el texto neutro (sin nombre ni tela). */
  const capBlake = showBlake ? (
    <>
      <b>I</b> Blake Ancient <span>Candem · negro lavado · oversize</span>
    </>
  ) : (
    <>
      <b>I</b> {sealed?.blake}
    </>
  )
  const capCruci = showCruci ? (
    <>
      <b>II</b> Crucifixion <span>Suiza · crudo · oversize</span>
    </>
  ) : (
    <>
      <b>II</b> {sealed?.cruci}
    </>
  )
  const FbTitle = embedded ? 'h1' : 'h2'

  return (
    <section ref={root} className={styles.root} data-live={live} data-embedded={embedded ? 'true' : undefined} aria-label="Estudio de escena: REVERENZA">
      {/* ───────── Escenario con cámara (scrub) ───────── */}
      <div className={styles.stage} data-stage>
        <div className={styles.skyB} data-sky-b aria-hidden="true">
          <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" draggable={false} className={styles.paint} />
        </div>
        <div className={styles.skyA} data-sky-a aria-hidden="true">
          <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" priority draggable={false} className={styles.paint} />
          {/* parche de nubes (mismo encuadre que el cielo): oculta las figuras que el primer plano ya pinta, para poder moverlos a distinta velocidad sin gemelos */}
          <Image src={`${E}/sky-a-fill.webp`} alt="" fill sizes="100vw" priority draggable={false} className={styles.paint} />
        </div>
        <div className={styles.orb} data-orb aria-hidden="true">
          <Image src={`${E}/orb.webp`} alt="" width={900} height={1177} priority draggable={false} className={styles.orbImg} />
        </div>
        <div className={styles.fgA} data-fg-a aria-hidden="true">
          <Image src={`${E}/fg-a.webp`} alt="" fill sizes="100vw" priority draggable={false} className={styles.paint} />
        </div>
        <div className={styles.shade} aria-hidden="true" />
        {embedded && <div className={styles.navScrim} aria-hidden="true" />}
        {/* luz cálida que crece hacia el orbe durante el acercamiento y se apaga al entrar en la transición */}
        <div className={styles.light} data-light aria-hidden="true" />
        {/* el título va POR ENCIMA del primer plano pintado: las figuras del fresco ya no lo velan */}
        <div className={styles.titleWrap}>
          <h1 className={styles.title} data-title>
            REVERENZA
          </h1>
        </div>

        <div className={styles.flash} data-flash aria-hidden="true" />

        <div className={styles.g} data-g="blake" style={{ ...ar(BLAKE), '--gl': 'var(--bl-x)', '--gt': 'var(--bl-y)' } as CSSProperties}>
          <div className={styles.sway} data-sway>
            <span className={styles.cord} aria-hidden="true" />
            <span className={styles.ring} aria-hidden="true" />
            {showBlake && (
              <Image
                className={styles.tee}
                src={BLAKE.src}
                width={BLAKE.w}
                height={BLAKE.h}
                priority
                draggable={false}
                alt="Camiseta Blake Ancient, vista frontal (mockup provisional)"
              />
            )}
          </div>
        </div>
        <div className={styles.g} data-g="cruci" style={{ ...ar(CRUCI), '--gl': 'var(--cr-x)', '--gt': 'var(--cr-y)' } as CSSProperties}>
          <div className={`${styles.sway} ${styles.swayB}`} data-sway>
            <span className={styles.cord} aria-hidden="true" />
            <span className={styles.ring} aria-hidden="true" />
            {showCruci && (
              <Image
                className={styles.tee}
                src={CRUCI.src}
                width={CRUCI.w}
                height={CRUCI.h}
                priority
                draggable={false}
                alt="Camiseta Crucifixion, vista frontal (mockup provisional)"
              />
            )}
          </div>
        </div>

        {BOARDS.map((b, i) => (
          <div key={b.id} className={styles.board} data-board={i} style={{ '--d': BOARD_POS.desk[i].d, zIndex: 1 + Math.round(BOARD_POS.desk[i].d * 3) } as CSSProperties}>
            <div className={styles.bob} style={{ animationDelay: `${-i * 1.7}s` }}>
              <Image className={styles.boardImg} src={b.src} width={b.w} height={b.h} alt={`Tabla ${b.name} (provisional)`} draggable={false} />
            </div>
          </div>
        ))}

        <p className={styles.meta}>
          <span>MNFSTO — ART DEPT</span>
          <span>Colección REVERENZA</span>
        </p>
        <p className={styles.credit}>
          {PREVIEW && <>Vista previa experimental · </>}
          <Link href="/motion-lab/editions-study/creditos" prefetch={false} className={styles.creditLink}>
            Créditos y licencias
          </Link>{' '}
          · {CREDIT}
        </p>
        <div className={styles.ui} data-ui="s1">
          <p className={styles.cap}>{capBlake}</p>
        </div>
        <div className={`${styles.ui} ${styles.two}`} data-ui="s2">
          <p className={styles.cap} data-cap="b">
            {capBlake}
          </p>
          <p className={styles.cap} data-cap="c">
            {capCruci}
          </p>
        </div>
        <div className={`${styles.ui} ${styles.three}`} data-ui="s3">
          <p className={styles.kicker}>Complementos · MNFSTO ART DEPT</p>
          <p className={styles.closing}>
            Cuatro tablas.
            <br />
            <em>Nueve prendas.</em>
          </p>
          {cta ? (
            <a href={cta.href} className={styles.cta}>
              {cta.label}
            </a>
          ) : (
            !embedded &&
            !PREVIEW && (
              <Link href="/motion-lab" prefetch={false} className={styles.back}>
                ← Motion Lab
              </Link>
            )
          )}
        </div>
      </div>

      {/* ───────── Alternativa estática (sin JS, movimiento reducido o pantalla muy baja) ───────── */}
      <div className={styles.fallback}>
        <article className={styles.sec}>
          <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" className={styles.paint} />
          <Image src={`${E}/orb.webp`} alt="" width={900} height={1177} className={styles.fbOrb} />
          <FbTitle className={styles.fbTitle}>REVERENZA</FbTitle>
          {showBlake && (
            <Image className={styles.fbTee} src={BLAKE.src} width={BLAKE.w} height={BLAKE.h} alt="Camiseta Blake Ancient, vista frontal (mockup provisional)" />
          )}
          <p className={`${styles.cap} ${styles.fbCap}`}>{capBlake}</p>
        </article>
        <article className={styles.sec}>
          <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.paint} />
          {showCruci && (
            <Image className={styles.fbTee} src={CRUCI.src} width={CRUCI.w} height={CRUCI.h} alt="Camiseta Crucifixion, vista frontal (mockup provisional)" />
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
          <p className={`${styles.cap} ${styles.fbCap}`}>
            Cuatro tablas. <span>Nueve prendas.</span>
          </p>
          {cta ? (
            <a href={cta.href} className={styles.back}>
              {cta.label}
            </a>
          ) : (
            !embedded &&
            !PREVIEW && (
              <Link href="/motion-lab" prefetch={false} className={styles.back}>
                ← Motion Lab
              </Link>
            )
          )}
          <p className={styles.credit}>
            {PREVIEW && <>Vista previa experimental · </>}
            <Link href="/motion-lab/editions-study/creditos" prefetch={false} className={styles.creditLink}>
              Créditos y licencias
            </Link>{' '}
            · {CREDIT}
          </p>
        </article>
      </div>
    </section>
  )
}
