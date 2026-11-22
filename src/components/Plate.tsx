'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { garments, type Callout, type Garment, type PlateSpec } from '@/data/garments'
import { getGsap } from '@/lib/gsap'
import type { ItemReveal } from '@/lib/useReveal'
import { Countdown } from './Countdown'
import { PlateFrame } from './PlateFrame'
import styles from './Plate.module.css'

const INTENSE = 48 * 3600 * 1000
/** Puntos del recorrido (0–1): lámina "asentada" de frente y giro a la espalda. Por variante. */
const FLOW = { plate: { SETTLED: 0.26, TURN: 0.44 }, fragment: { SETTLED: 0.3, TURN: 0.56 } }

type Side = 'front' | 'back'
interface Props {
  garment: Garment
  plate: PlateSpec
  reveal: ItemReveal
  liveUnlock: boolean
  onUnlockDone: () => void
}

/**
 * LÁMINA (dirección V2). Una sola arquitectura para sellada → desbloqueo en vivo → revelada:
 * - Sellada: marco de línea fina, numeral, silueta tramada, título "redactado" y cuenta regresiva
 *   monumental; en las últimas 48 h el marco se va pintando con el acento.
 * - Desbloqueo en vivo (GSAP, ~3.5 s): la cuenta se apaga, una línea de luz cruza la lámina, el velo
 *   se abre desde esa línea, el título redactado se sustituye por el nombre y aparecen los detalles.
 * - Revelada: coreografía guiada por el scroll: el marco se dibuja, la prenda se asienta, se señalan
 *   los detalles de la ficha, la prenda GIRA (frente → espalda) y entra el detalle de la estampa.
 */
export function Plate({ garment, plate, reveal, liveUnlock, onUnlockDone }: Props) {
  const revealed = reveal.state === 'revealed'
  const variant = plate.variant ?? 'plate'
  const { SETTLED, TURN } = FLOW[variant]
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const [side, setSide] = useState<Side>('front')
  const [scrubActive, setScrubActive] = useState(false)
  const [inView, setInView] = useState(false)

  const index = garments.findIndex((g) => g.id === garment.id) + 1
  const { front, back } = garment.views
  const ratio = front.width / front.height
  const intenseProgress = reveal.state === 'countdown' && reveal.intense ? 1 - reveal.remainingMs / INTENSE : 0

  // Visibilidad (pausa animaciones CSS continuas fuera de pantalla).
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // ── Coreografía por scroll (solo revelada, sin desbloqueo en curso, movimiento permitido, alto suficiente)
  useEffect(() => {
    const el = root.current
    const st = stage.current
    if (!revealed || liveUnlock || !el || !st) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 561px)', () => {
      setScrubActive(true)
      const q = gsap.utils.selector(st)
      const letters = q('[data-l]')
      const frontCallouts = q('[data-callouts="front"] li')
      const backCallouts = q('[data-callouts="back"] li')
      const pdFront = q('[data-pd="front"]')
      const pdBack = q('[data-pd="back"]')
      let cur: Side = 'front'
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            const s: Side = self.progress >= TURN ? 'back' : 'front'
            if (s !== cur) {
              cur = s
              setSide(s)
            }
          },
        },
      })
      if (plate.variant === 'fragment') {
        buildFragment(tl, q, TURN)
        tl.set({}, {}, 1)
        return () => setScrubActive(false)
      }
      tl.fromTo(q('[data-frame]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, ease: 'power1.inOut' }, 0)
        .fromTo(q('[data-numeral]'), { opacity: 0, yPercent: 10 }, { opacity: 1, yPercent: 0, duration: 0.18 }, 0.02)
        .fromTo(q('[data-garment]'), { opacity: 0, yPercent: 9, scale: 0.94 }, { opacity: 1, yPercent: 0, scale: 1, duration: 0.16, ease: 'power2.out' }, 0.02)
        // y: 0 explícito: GSAP pliega el translateY(112%) declarado en CSS como desplazamiento en px y no lo desharía solo.
        .fromTo(letters, { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 0.14, stagger: 0.012, ease: 'power3.out' }, 0.04)
        .fromTo(q('[data-fade]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.1, stagger: 0.02 }, 0.1)
        // Solo opacidad en las señalizaciones: GSAP pliega la propiedad CSS `translate` del <li> si toca su transform.
        .fromTo(frontCallouts, { opacity: 0 }, { opacity: 1, duration: 0.06, stagger: 0.03 }, 0.15)
        .to(frontCallouts, { opacity: 0, duration: 0.05 }, 0.33)
        .fromTo(q('[data-face="front"]'), { scaleX: 1 }, { scaleX: 0, duration: 0.07, ease: 'power2.in' }, 0.37)
        .fromTo(q('[data-light]'), { xPercent: -18, x: 0 }, { xPercent: 18, x: 0, duration: 0.16, ease: 'sine.inOut' }, 0.35)
        .fromTo(q('[data-face="back"]'), { scaleX: 0 }, { scaleX: 1, duration: 0.07, ease: 'power2.out' }, TURN)
        .fromTo(backCallouts, { opacity: 0 }, { opacity: 1, duration: 0.06, stagger: 0.03 }, 0.53)
        // Ancla la duración a 1: así cada posición del timeline es literalmente una fracción del recorrido de scroll
        // (y coincide con TURN/SETTLED, que se usan para el estado y el botón).
        .set({}, {}, 1)
      // Detalles reales de la ficha (V2.3): el del frente aparece con las señalizaciones y se retira antes del giro; el del reverso entra tras él.
      // Solo si la prenda los define (el resto de láminas no cambia).
      const art = q('[data-detail]') // recorte antiguo (Head of Christ); Blake ya usa `details`
      if (art.length) tl.fromTo(art, { opacity: 0, x: -30, rotate: -2 }, { opacity: 1, x: 0, rotate: 1.5, duration: 0.12, ease: 'power2.out' }, 0.56)
      if (pdFront.length) tl.fromTo(pdFront, { opacity: 0, x: -24, rotate: -2 }, { opacity: 1, x: 0, rotate: -1, duration: 0.1, ease: 'power2.out' }, 0.2).to(pdFront, { opacity: 0, duration: 0.05 }, 0.33)
      if (pdBack.length) tl.fromTo(pdBack, { opacity: 0, x: -24, rotate: 2 }, { opacity: 1, x: 0, rotate: 1, duration: 0.1, ease: 'power2.out' }, 0.56)
      return () => setScrubActive(false)
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [revealed, liveUnlock, plate.variant, TURN])

  // ── Desbloqueo en vivo: el velo de la lámina sellada se abre sobre la prenda ya montada debajo.
  useEffect(() => {
    if (!liveUnlock || !veil.current || !stage.current) return
    const { gsap } = getGsap()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finish = () => {
      // Salto instantáneo al punto "asentado" del recorrido: visualmente idéntico (el escenario es sticky)
      // y así el scrub que se crea a continuación no deshace lo que acaba de revelarse.
      const el = root.current
      if (el && !reduce) {
        const r = el.getBoundingClientRect()
        const inside = r.top <= 0 && r.bottom >= window.innerHeight
        if (inside || (r.top > 0 && r.top < window.innerHeight * 0.6)) {
          window.scrollTo({ top: window.scrollY + r.top + SETTLED * (el.offsetHeight - window.innerHeight), behavior: 'instant' as ScrollBehavior })
        }
      }
      onUnlockDone()
    }
    if (reduce) {
      finish()
      return
    }
    const v = gsap.utils.selector(veil.current)
    const s = gsap.utils.selector(stage.current)
    const tl = gsap.timeline({ onComplete: finish })
    tl.to(v('[data-zero]'), { opacity: 0, y: -10, duration: 0.5, ease: 'power2.in' }, 0)
      .to(v('[data-redacted]'), { opacity: 0, duration: 0.4 }, 0.1)
      .fromTo(v('[data-beam]'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, 0.3)
      .to(v('[data-progress]'), { strokeDasharray: '1 1', duration: 0.5, ease: 'power1.in' }, 0.3)
      .fromTo(v('[data-hatch]'), { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(50% 0% 50% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0.9)
      .to(v('[data-beam]'), { opacity: 0, duration: 0.6 }, 1.5)
      .fromTo(s('[data-garment]'), { scale: 1.05, filter: 'brightness(1.4)' }, { scale: 1, filter: 'brightness(1)', duration: 1.3, ease: 'power2.out' }, 0.9)
      .fromTo(s('[data-l]'), { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 0.8, stagger: 0.03, ease: 'power3.out' }, 1.5)
      .fromTo(s('[data-fade]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 2.0)
      .fromTo(s('[data-callouts="front"] li'), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.12 }, 2.3)
      .to(veil.current, { opacity: 0, duration: 0.4 }, 3.0)
    return () => {
      tl.kill()
    }
  }, [liveUnlock, onUnlockDone, SETTLED])

  const flip = () => {
    const el = root.current
    if (scrubActive && el) {
      const target = side === 'front' ? TURN + 0.1 : SETTLED
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + target * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
    } else setSide((s) => (s === 'front' ? 'back' : 'front'))
  }

  const themeVars = {
    '--bg': garment.theme.bg,
    '--fg': garment.theme.fg,
    '--accent': garment.theme.accent,
    '--ratio': ratio,
    '--sil': `url(${garment.views.silhouette})`,
  } as React.CSSProperties

  const kicker = revealed ? garment.type : reveal.state === 'soon' ? 'Próximamente' : 'Próxima revelación'

  return (
    <section
      ref={root}
      id={`prenda-${garment.id}`}
      className={`${styles.plate} ${revealed ? styles.revealed : styles.sealed}`}
      style={themeVars}
      data-side={side}
      data-variant={plate.variant}
      data-slug={garment.id}
      data-inview={inView}
      data-scrub={scrubActive}
      data-intense={reveal.intense || undefined}
      aria-labelledby={`${garment.id}-title`}
    >
      <div ref={stage} className={styles.stage}>
        <span className={styles.numeral} data-numeral aria-hidden="true">
          {plate.numeral}
        </span>
        <div className={styles.light} data-light aria-hidden="true" />

        <header className={styles.head}>
          <p className={styles.kicker} data-fade>
            <span>Lámina {plate.numeral}</span>
            <span>
              {String(index).padStart(2, '0')} / {String(garments.length).padStart(2, '0')}
            </span>
            <span>{kicker}</span>
          </p>
          {revealed ? (
            <>
              <h2 id={`${garment.id}-title`} className={styles.title} aria-label={garment.name}>
                {garment.name.split(' ').map((w, wi) => (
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
              <p className={styles.caption} data-fade>
                {plate.caption}
              </p>
            </>
          ) : (
            <>
              <h2 id={`${garment.id}-title`} className={styles.title} aria-label={garment.teaser}>
                <span className={styles.redacted} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </h2>
              <p className={styles.caption}>{garment.teaser} · Una nueva pieza está por descubrirse.</p>
            </>
          )}
        </header>

        <figure className={styles.figure}>
          <div className={styles.frameBox} data-garment-box>
            <PlateFrame progress={revealed ? 0 : intenseProgress} />
            {revealed && plate.variant === 'fragment' && <span className={styles.seam} data-seam aria-hidden="true" />}
            {revealed ? (
              <>
                <div className={styles.garment} data-garment>
                  <div className={styles.face} data-face="front">
                    <Image
                      src={front.src}
                      alt={`${garment.type} ${garment.name}, vista delantera (mockup provisional)`}
                      width={front.width}
                      height={front.height}
                      sizes="(min-width: 900px) 40vw, 76vw"
                      priority={index === 1}
                      draggable={false}
                    />
                  </div>
                  <div className={styles.face} data-face="back">
                    <Image
                      src={back.src}
                      alt={`${garment.type} ${garment.name}, vista posterior (mockup provisional)`}
                      width={back.width}
                      height={back.height}
                      sizes="(min-width: 900px) 40vw, 76vw"
                      draggable={false}
                    />
                  </div>
                </div>
                <Callouts items={plate.callouts.front} face="front" />
                <Callouts items={plate.callouts.back} face="back" />
              </>
            ) : (
              <div className={styles.hatch} role="img" aria-label={`${garment.teaser}: prenda aún oculta`}>
                <span className={styles.hatchFill} aria-hidden="true" />
                <span className={styles.scan} aria-hidden="true" />
              </div>
            )}
          </div>

          {revealed && (
            <>
              <button type="button" className={styles.flip} aria-pressed={side === 'back'} onClick={flip}>
                {side === 'front' ? 'Ver espalda' : 'Ver frente'}
              </button>
              {/* Las dos leyendas comparten celda (la inactiva, invisible): la altura es la mayor de las dos y el giro frente → espalda no mueve el resto de la lámina (CLS). */}
              <div className={styles.legendStack}>
                {(['front', 'back'] as const).map((k) => (
                  <ol key={k} className={styles.legend} data-off={side !== k || undefined} aria-hidden={side !== k || undefined} aria-label={`Detalles, vista ${k === 'front' ? 'delantera' : 'posterior'}`}>
                    {plate.callouts[k].map((c, i) => (
                      <li key={c.label}>
                        <span>{i + 1}</span> {c.label}
                      </li>
                    ))}
                  </ol>
                ))}
              </div>
            </>
          )}
        </figure>

        {revealed &&
          (['front', 'back'] as const).map((k) => {
            const d = plate.details?.[k]
            return (
              d && (
                <figure key={k} className={`${styles.detail} ${styles.pd}`} data-pd={k} style={{ '--pdw': d.size } as React.CSSProperties}>
                  <Image src={d.src} alt={d.alt} width={d.width} height={d.height} sizes="(min-width: 900px) 20vw, 1px" loading="lazy" draggable={false} />
                  <figcaption>{d.caption}</figcaption>
                </figure>
              )
            )
          })}

        {revealed && plate.art && (
          <figure className={styles.detail} data-detail>
            <Image src={plate.art.src} alt={`Detalle de la estampa posterior de ${garment.name} (recorte de la ficha técnica)`} width={plate.art.width} height={plate.art.height} sizes="(min-width: 900px) 18vw, 30vw" draggable={false} />
            <figcaption>Estampa posterior · recorte de ficha</figcaption>
          </figure>
        )}

        {revealed ? (
          <div className={styles.facts} data-fade>
            <dl>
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
              <div className={styles.wide}>
                <dt>Estampado {side === 'front' ? 'delantero' : 'posterior'}</dt>
                {/* Ambos textos en la misma celda (el inactivo, invisible): el bloque no cambia de altura al girar. */}
                <dd className={styles.swap}>
                  {(['front', 'back'] as const).map((k) => (
                    <span key={k} data-off={side !== k || undefined} aria-hidden={side !== k || undefined}>
                      {k === 'front' ? garment.print.front : (garment.print.back ?? garment.print.front)}
                    </span>
                  ))}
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
        ) : (
          <div className={styles.count}>
            {reveal.state === 'countdown' && reveal.revealAtMs !== null ? (
              <Countdown remainingMs={reveal.remainingMs} revealAtMs={reveal.revealAtMs} intense={reveal.intense} />
            ) : (
              <p className={styles.tba}>Fecha por confirmar</p>
            )}
            <p className={styles.countCopy}>
              {reveal.state === 'soon' ? 'Vuelve pronto.' : reveal.intense ? 'Menos de 48 horas. El marco se completa con la cuenta.' : 'Regresa cuando termine la cuenta regresiva.'}
            </p>
          </div>
        )}

        {liveUnlock && (
          <div ref={veil} className={styles.veil} aria-hidden="true">
            <div className={styles.veilBox}>
              <svg className={styles.veilFrame} width="100%" height="100%">
                <rect x="0.5" y="0.5" pathLength={1} data-progress style={{ width: 'calc(100% - 1px)', height: 'calc(100% - 1px)', strokeDasharray: `${intenseProgress || 0.98} 1` }} />
              </svg>
              <span className={styles.hatchFill} data-hatch />
              <span className={styles.beam} data-beam />
            </div>
            <span className={styles.veilRedacted} data-redacted>
              <i />
              <i />
              <i />
            </span>
            <span className={styles.zero} data-zero>
              00 : 00 : 00
            </span>
          </div>
        )}
      </div>
    </section>
  )
}

function Callouts({ items, face }: { items: Callout[]; face: Side }) {
  return (
    <ul className={styles.callouts} data-callouts={face} aria-hidden="true">
      {items.map((c, i) => (
        <li key={c.label} data-side={c.side ?? (c.x > 50 ? 'right' : 'left')} style={{ '--xn': c.x, '--yn': c.y } as React.CSSProperties}>
          <i className={styles.dot}>{i + 1}</i>
          <span className={styles.lead} />
          <span className={styles.label}>{c.label}</span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Coreografía de Crucifixion (V2.2.1). I aparición (0–.26): el marco se dibuja, el nombre sube letra a letra
 * (siempre una sola palabra legible, fuera de la prenda) y la prenda se desvela de abajo arriba. II detalles
 * (.3–.5): cada señalización se enciende sola. III reverso: una costura de luz recorre la prenda y el frente
 * se retira dejando ver la espalda completa; luego los detalles del reverso, uno a uno.
 * La prenda nunca se deforma ni se escala; el texto no la cubre en ningún punto.
 */
function buildFragment(tl: gsap.core.Timeline, q: (s: string) => Element[], turn: number) {
  const spot = (items: Element[], from: number, step: number, keepLast: boolean) =>
    items.forEach((el, i) => {
      const t = from + i * step
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: step * 0.35 }, t)
      if (!(keepLast && i === items.length - 1)) tl.to(el, { opacity: 0, duration: step * 0.3 }, t + step * 0.7)
    })
  tl.fromTo(q('[data-frame]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2, ease: 'power1.inOut' }, 0)
    .fromTo(q('[data-l]'), { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 0.14, stagger: 0.012, ease: 'power3.out' }, 0.02)
    .fromTo(q('[data-garment]'), { opacity: 0, yPercent: 7, clipPath: 'inset(100% 0% 0% 0%)' }, { opacity: 1, yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.22, ease: 'power2.out' }, 0.04)
    .fromTo(q('[data-fade]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.1, stagger: 0.02 }, 0.14)
  spot(q('[data-callouts="front"] li'), 0.3, 0.075, false)
  // Detalles reales (V2.3): el delantero acompaña a las señalizaciones del frente y se retira con la costura; el trasero entra tras el giro.
  tl.fromTo(q('[data-pd="front"]'), { opacity: 0, x: -24, rotate: -2 }, { opacity: 1, x: 0, rotate: -1, duration: 0.08, ease: 'power2.out' }, 0.26)
    .to(q('[data-pd="front"]'), { opacity: 0, duration: 0.04 }, turn - 0.08)
    .fromTo(q('[data-pd="back"]'), { opacity: 0, x: -24, rotate: 2 }, { opacity: 1, x: 0, rotate: 1, duration: 0.08, ease: 'power2.out' }, turn + 0.06)
  tl.fromTo(q('[data-seam]'), { left: '3%', opacity: 0 }, { left: '97%', opacity: 1, duration: 0.1, ease: 'power1.inOut' }, turn - 0.06)
    .to(q('[data-seam]'), { opacity: 0, duration: 0.03 }, turn + 0.04)
    .fromTo(q('[data-face="front"]'), { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.1, ease: 'power1.inOut' }, turn - 0.06)
  spot(q('[data-callouts="back"] li'), turn + 0.07, 0.085, true)
}
