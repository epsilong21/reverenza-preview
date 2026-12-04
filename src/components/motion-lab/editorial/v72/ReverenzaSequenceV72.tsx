'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { CinemaUnit } from '@/lib/releaseShapes'
import { SEALED_CHAPTER, SEALED_THEME } from '@/lib/releaseShapes'
import styles from '../ReverenzaSequenceV70.module.css'
import sealed from './SealedSlot.module.css'

/**
 * V7.2 — la secuencia V7.0, intacta, alimentada por la compuerta de disponibilidad.
 *
 * Diferencia con V7.0: este componente NO importa `@/data/garments`. Recibe ocho unidades ya resueltas
 * en el build (`src/lib/release.ts`); una prenda sin publicar llega como hueco numerado, sin nombre,
 * imagen, tela ni tono, de modo que no hay nada reservado que ocultar en el cliente.
 *
 * Geometría: idéntica a V7.0. Siempre ocho unidades + el cierre; un hueco ocupa su unidad completa de
 * timeline, así que el ritmo de scroll no cambia según cuántas prendas estén abiertas.
 */

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const E = `${BP}/editions-study`
const A = `${BP}/reverenza-art`

/** Ocho unidades de prenda + el cierre. Constante: la geometría no depende de cuántas estén abiertas. */
const GARMENT_UNITS = 8
const TOTAL_UNITS = GARMENT_UNITS + 1

const UNIT_SVH = 1700 / TOTAL_UNITS
const HANDOFF = 0.14
const OPEN_SVH = 280
const GARMENT_SVH = (TOTAL_UNITS - HANDOFF) * UNIT_SVH
const OUTER_SVH = Math.round(100 + OPEN_SVH + GARMENT_SVH)
const OPEN_FRAC = OPEN_SVH / (OPEN_SVH + GARMENT_SVH)

const IN_FADE = 0.12
const OUT_FADE = 0.12
const FLIP_START = 0.4
const FLIP_RANGE = 0.25

/** Proporción fija del velo sellado: no se deriva de la imagen reservada. */
const SEALED_AR = '0.780'

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const smooth = (x: number) => x * x * (3 - 2 * x)
const easeOut = (x: number) => 1 - (1 - x) ** 3
const easeIn = (x: number) => x * x

const CLOSING_CHAPTER = {
  lightX: '50%', lightY: '20%', lightColor: 'rgba(200,165,70,0.12)', lightRadius: '62% 42%',
}

function isLight(hex: string): boolean {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 > 110
}

const keyOf = (u: CinemaUnit) => (u.released ? u.id : u.slot)
const anchorOf = (u: CinemaUnit) => `#prenda-${u.released ? u.id : u.ordinal}`
const themeOf = (u: CinemaUnit) => (u.released ? u.theme : SEALED_THEME)
const chapterOf = (u: CinemaUnit) => (u.released ? u.chapter : SEALED_CHAPTER)

export interface ReverenzaSequenceV72Props {
  units: CinemaUnit[]
  collectionAnchor?: string
}

export function ReverenzaSequenceV72({
  units,
  collectionAnchor = '#coleccion-fichas',
}: ReverenzaSequenceV72Props) {
  const outerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const lightLayerRef = useRef<HTMLDivElement>(null)
  const closingRef = useRef<HTMLDivElement>(null)

  const frescoLayerRef = useRef<HTMLDivElement>(null)
  const frescoImgRef = useRef<HTMLImageElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const kickerRef = useRef<HTMLParagraphElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const sublineRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)

  const slotRefs = useRef<(HTMLElement | null)[]>(units.map(() => null))
  const flipRefs = useRef<(HTMLElement | null)[]>(units.map(() => null))
  const artRefs = useRef<(HTMLElement | null)[]>(units.map(() => null))

  const [mounted, setMounted] = useState(false)
  const [activeGarmentIdx, setActiveGarmentIdx] = useState(0)
  const [isClosing, setIsClosing] = useState(false)
  const [isOpening, setIsOpening] = useState(true)

  const isLiveRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const activeIdxRef = useRef(0)
  const isClosingRef = useRef(false)
  const isOpeningRef = useRef(true)

  useEffect(() => { setMounted(true) }, []) // eslint-disable-line react-hooks/set-state-in-effect

  useEffect(() => {
    isLiveRef.current = true
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let shown = -1
    let lastTs = 0

    function applyOpening(op: number, opening: boolean) {
      const layer = frescoLayerRef.current
      const img = frescoImgRef.current
      const glow = glowRef.current
      const slot = slotRefs.current[0]
      const art = artRefs.current[0]

      if (img) {
        img.style.transform = reduced
          ? 'none'
          : `scale(${(1 + 0.12 * op + 0.26 * easeIn(op)).toFixed(4)})`
      }

      if (layer) {
        const fade = reduced ? smooth(seg(op, 0.45, 0.85)) : smooth(seg(op, 0.58, 0.98))
        layer.style.opacity = (1 - fade).toFixed(3)
        const hr = reduced ? 0 : 150 * smooth(seg(op, 0.44, 1))
        const mask = hr > 0.5
          ? `radial-gradient(ellipse ${hr.toFixed(2)}vmax ${(hr * 0.82).toFixed(2)}vmax at 50% 42%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.18) 22%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.86) 76%, #000 100%)`
          : 'none'
        layer.style.setProperty('mask-image', mask)
        layer.style.setProperty('-webkit-mask-image', mask)
        layer.style.visibility = fade >= 1 ? 'hidden' : 'visible'
      }

      if (glow) {
        const g = reduced ? 0 : 0.85 * smooth(seg(op, 0.38, 0.62)) * (1 - smooth(seg(op, 0.70, 0.97)))
        glow.style.opacity = g.toFixed(3)
      }

      const titleOut = smooth(seg(op, 0.42, 0.56))
      const items: [HTMLElement | null, number, number, number][] = [
        [kickerRef.current, 0.06, 0.24, 0.9],
        [titleRef.current, 0.10, 0.32, 1],
        [sublineRef.current, 0.18, 0.36, 0.85],
        [ctaRef.current, 0.24, 0.40, 0.75],
      ]
      for (const [el, a, b, max] of items) {
        if (!el) continue
        const tin = reduced ? 1 : easeOut(seg(op, a, b))
        const o = tin * (1 - titleOut) * max
        const sc = el === titleRef.current ? 1 + titleOut * 0.05 : 1
        el.style.opacity = o.toFixed(3)
        el.style.transform = reduced
          ? 'none'
          : `translateY(${((1 - tin) * 18 - titleOut * 26).toFixed(1)}px) scale(${sc.toFixed(4)})`
      }
      if (ctaRef.current) {
        ctaRef.current.style.pointerEvents = titleOut < 0.5 && op > 0.2 ? 'auto' : 'none'
      }

      if (!opening) return

      if (slot) {
        const o = reduced ? smooth(seg(op, 0.45, 0.8)) : smooth(seg(op, 0.50, 0.74))
        slot.style.opacity = o.toFixed(3)
        const ty = reduced ? 0 : 3 * (1 - easeOut(seg(op, 0.50, 0.92)))
        slot.style.setProperty('--slot-ty', `${ty.toFixed(2)}%`)
        const s = reduced ? 1 : 0.76 + 0.24 * easeOut(seg(op, 0.50, 0.97))
        const bl = reduced ? 0 : 7 * (1 - easeOut(seg(op, 0.50, 0.80)))
        slot.style.setProperty('--fig-s', s.toFixed(4))
        slot.style.setProperty('--fig-f', bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none')
      }
      if (art) {
        art.style.opacity = smooth(seg(op, 0.62, 0.95)).toFixed(3)
        art.style.transform = `translateY(${((HANDOFF - 0.5) * 5).toFixed(2)}%)`
      }
    }

    function apply(p: number) {
      const opening = p < OPEN_FRAC
      const op = opening ? p / OPEN_FRAC : 1
      const garmentFloat = opening
        ? HANDOFF
        : HANDOFF + ((p - OPEN_FRAC) / (1 - OPEN_FRAC)) * (TOTAL_UNITS - HANDOFF)

      const isClosingNow = garmentFloat >= GARMENT_UNITS
      const activeIdx = isClosingNow ? -1 : Math.min(Math.floor(garmentFloat), GARMENT_UNITS - 1)

      if (activeIdx !== activeIdxRef.current) { activeIdxRef.current = activeIdx; setActiveGarmentIdx(activeIdx) }
      if (isClosingNow !== isClosingRef.current) { isClosingRef.current = isClosingNow; setIsClosing(isClosingNow) }
      if (opening !== isOpeningRef.current) { isOpeningRef.current = opening; setIsOpening(opening) }

      for (let i = 0; i < GARMENT_UNITS; i++) {
        const slotEl = slotRefs.current[i]
        const flipEl = flipRefs.current[i]
        if (!slotEl) continue

        const gProgress = clamp01(garmentFloat - i)
        const opacity = Math.max(0, Math.min(gProgress / IN_FADE, (1 - gProgress) / OUT_FADE, 1))
        const yPct = (1 - Math.min(1, gProgress / IN_FADE)) * 2.5

        slotEl.style.opacity = opacity.toFixed(3)
        slotEl.style.setProperty('--slot-ty', `${yPct.toFixed(2)}%`)
        slotEl.style.setProperty('--fig-s', '1')
        slotEl.style.setProperty('--fig-f', 'none')

        const phase = gProgress < FLIP_START ? 'front'
          : gProgress < (FLIP_START + FLIP_RANGE) ? 'flipping'
          : 'back'
        if (slotEl.dataset.phase !== phase) slotEl.dataset.phase = phase

        // El hueco sellado no gira: no hay espalda que mostrar.
        if (flipEl) {
          const fp = clamp01((gProgress - FLIP_START) / FLIP_RANGE)
          flipEl.style.setProperty('--ry', `${(fp * 180).toFixed(2)}deg`)
        }

        const artEl = artRefs.current[i]
        if (artEl) {
          const artOp = Math.max(0, Math.min(gProgress / 0.12, (1 - gProgress) / 0.12, 1))
          artEl.style.opacity = artOp.toFixed(3)
          artEl.style.transform = `translateY(${((gProgress - 0.5) * 5).toFixed(2)}%)`
        }
      }

      applyOpening(op, opening)

      const closingEl = closingRef.current
      if (closingEl) {
        const cp = Math.max(0, garmentFloat - GARMENT_UNITS)
        closingEl.style.opacity = Math.min(1, cp / IN_FADE).toFixed(3)
      }
    }

    function tick(ts: number) {
      if (!isLiveRef.current) { rafRef.current = null; return }

      const outer = outerRef.current
      if (outer) {
        const scrolled = Math.max(0, -outer.getBoundingClientRect().top)
        const total = outer.scrollHeight - window.innerHeight
        const target = total > 0 ? Math.min(1, scrolled / total) : 0

        if (shown < 0 || reduced) {
          shown = target
        } else {
          const dt = Math.min(64, ts - lastTs || 16)
          shown += (target - shown) * (1 - Math.exp(-dt / 85))
          if (Math.abs(target - shown) < 0.00002) shown = target
        }
        lastTs = ts
        apply(shown)
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    const stage = stageRef.current
    let io: IntersectionObserver | undefined
    if (stage) {
      io = new IntersectionObserver(([entry]) => {
        isLiveRef.current = entry.isIntersecting
        if (entry.isIntersecting && rafRef.current === null) {
          shown = -1
          rafRef.current = requestAnimationFrame(tick)
        }
      })
      io.observe(stage)
    }

    return () => {
      isLiveRef.current = false
      if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
      io?.disconnect()
    }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    const lightEl = lightLayerRef.current
    if (!stage || !mounted) return

    const u = activeGarmentIdx >= 0 ? units[activeGarmentIdx] : null
    const th = u ? themeOf(u) : null
    const ch = u ? chapterOf(u) : CLOSING_CHAPTER

    stage.style.backgroundColor = th ? th.bg : isClosingRef.current ? '#1a1310' : themeOf(units[0]).bg
    stage.style.setProperty('--fg', th ? th.fg : 'var(--bone, #ece6d8)')
    stage.style.setProperty('--accent', th ? th.accent : '#c4a35a')
    stage.style.setProperty('--accent-muted', th ? `${th.accent}44` : 'rgba(196,163,90,0.26)')

    if (lightEl) {
      lightEl.style.background =
        `radial-gradient(ellipse ${ch.lightRadius} at ${ch.lightX} ${ch.lightY}, ${ch.lightColor} 0%, transparent 70%)`
    }
  }, [activeGarmentIdx, mounted, units])

  const activeUnit = activeGarmentIdx >= 0 ? units[activeGarmentIdx] : null
  const lightBg = !isClosing && activeUnit !== null && isLight(themeOf(activeUnit).bg)

  const scrollToTop = useCallback(() => {
    outerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      data-open-frac={OPEN_FRAC.toFixed(5)}
      style={{ '--total-svh': OUTER_SVH } as CSSProperties}
    >
      <section ref={stageRef} className={styles.stage} aria-label="REVERENZA — Colección">
        <div className={styles.bg} aria-hidden="true">
          <div className={styles.skyA} style={{ opacity: lightBg ? 0.14 : 0.07 }}>
            <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" className={styles.bgImg} />
            <Image src={`${E}/sky-a-fill.webp`} alt="" fill sizes="100vw" className={styles.bgImg} />
          </div>
          <div className={styles.skyB} style={{ opacity: !lightBg ? 0.18 : 0 }}>
            <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.bgImg} />
          </div>
        </div>

        <div ref={lightLayerRef} className={styles.lightLayer} aria-hidden="true" />

        <div className={styles.stageCeiling} aria-hidden="true" />
        <div className={styles.stageFloor} aria-hidden="true" />
        <div className={styles.stageSidesL} aria-hidden="true" />
        <div className={styles.stageSidesR} aria-hidden="true" />

        <div ref={frescoLayerRef} className={styles.fresco} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={frescoImgRef}
            src={`${A}/apertura-1920.webp`}
            srcSet={`${A}/apertura-1280.webp 1280w, ${A}/apertura-1920.webp 1920w, ${A}/apertura-4k.webp 3840w`}
            sizes="100vw"
            width={1920}
            height={1080}
            alt=""
            className={styles.frescoImg}
            draggable={false}
            fetchPriority="high"
          />
        </div>
        <div ref={glowRef} className={styles.glow} aria-hidden="true" />

        {units.map((u, i) => {
          if (!u.released || !u.art) return null
          return (
            <div
              key={keyOf(u)}
              ref={(el) => { artRefs.current[i] = el }}
              className={styles.artOverlay}
              data-garment={u.id}
              data-layout={u.layout}
              data-light-bg={isLight(u.theme.bg) ? 'true' : 'false'}
              aria-hidden="true"
            >
              <Image
                src={u.art.src}
                width={u.art.width}
                height={u.art.height}
                alt=""
                className={styles.artImg}
                draggable={false}
                sizes="45vw"
              />
            </div>
          )
        })}

        <div className={styles.garmentArea} aria-live="polite" aria-atomic="true">
          {units.map((u, i) => (
            <div
              key={keyOf(u)}
              ref={(el) => { if (el) slotRefs.current[i] = el }}
              className={styles.garmentSlot}
              data-garment={u.released ? u.id : u.slot}
              data-layout={u.released ? u.layout : 'center'}
              data-phase="front"
              data-sealed={u.released ? undefined : 'true'}
              aria-hidden={!mounted || activeGarmentIdx !== i}
            >
              <span className={styles.numeral} aria-hidden="true">{u.numeral}</span>
              <div className={styles.groundShadow} aria-hidden="true" />

              <div className={styles.garmentFigure} aria-hidden="true">
                <div className={styles.perspectiveWrap}>
                  {u.released ? (
                    <div
                      ref={(el) => { if (el) flipRefs.current[i] = el }}
                      className={styles.flipCard}
                      style={{ '--card-ar': (u.views.front.width / u.views.front.height).toFixed(3) } as CSSProperties}
                    >
                      <div className={styles.flipFace} data-side="front">
                        <Image
                          src={u.views.front.src}
                          width={u.views.front.width}
                          height={u.views.front.height}
                          alt={`${u.name} — frente`}
                          className={styles.garmentImg}
                          priority={i === 0}
                          draggable={false}
                          sizes="(max-width: 699px) 80vw, (max-width: 1440px) 50vw, 44vw"
                        />
                      </div>
                      <div className={styles.flipFace} data-side="back">
                        <Image
                          src={u.views.back.src}
                          width={u.views.back.width}
                          height={u.views.back.height}
                          alt={`${u.name} — espalda`}
                          className={styles.garmentImg}
                          draggable={false}
                          sizes="(max-width: 699px) 80vw, (max-width: 1440px) 50vw, 44vw"
                        />
                      </div>
                    </div>
                  ) : (
                    /* Hueco sellado: forma propia, dibujada solo con CSS. No hay archivo que pedir. */
                    <div className={styles.flipCard} style={{ '--card-ar': SEALED_AR } as CSSProperties}>
                      <div className={styles.flipFace} data-side="front">
                        <div className={sealed.veil}>
                          <span className={sealed.veilGhost} aria-hidden="true">{u.numeral}</span>
                          <span className={sealed.veilScan} aria-hidden="true" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.garmentInfo}>
                <span className={styles.infoRule} aria-hidden="true" />
                <div className={styles.garmentMeta}>
                  <span className={styles.garmentNum}>{u.ordinal}</span>
                  {u.released && (
                    <>
                      <span className={styles.metaDivider} aria-hidden="true">—</span>
                      <span className={styles.garmentColorEn}>{u.color}</span>
                    </>
                  )}
                </div>
                {u.released ? (
                  <>
                    <h2 className={styles.garmentName}>{u.name}</h2>
                    <p className={styles.phaseHint} aria-hidden="true">Desliza para ver espalda</p>
                    <p className={styles.phaseHintBack} aria-hidden="true">Vista posterior</p>
                    <span className="sr-only">{u.name}, {u.color}</span>
                  </>
                ) : (
                  <>
                    <h2 className={`${styles.garmentName} ${sealed.name}`} aria-hidden="true">
                      <span className={sealed.redacted} />
                    </h2>
                    <span className="sr-only">{`Prenda ${u.ordinal}, aún sin revelar`}</span>
                  </>
                )}
                <div className={styles.garmentActions}>
                  <a
                    href={anchorOf(u)}
                    className={styles.ctaSeeDetails}
                    tabIndex={mounted && activeGarmentIdx === i ? 0 : -1}
                    aria-label={u.released ? `Ver ficha de ${u.name}` : `Ver prenda ${u.ordinal}`}
                  >
                    Ver ficha <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.titleLayer}>
          <p ref={kickerRef} className={styles.kicker} aria-hidden="true">
            MNFSTO — ART DEPT · MMXXVI
          </p>
          <h1 ref={titleRef} className={styles.title}>REVERENZA</h1>
          <p ref={sublineRef} className={styles.subline}>
            <em>Ocho prendas. Una reverencia a la pintura sagrada.</em>
          </p>
          <a ref={ctaRef} href={collectionAnchor} className={styles.cta} tabIndex={isOpening ? 0 : -1}>
            Descubrir la colección <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div
          ref={closingRef}
          className={styles.closingScene}
          aria-hidden={!isClosing}
          style={{ pointerEvents: isClosing ? 'auto' : 'none' }}
        >
          <p className={styles.closingKicker}>MNFSTO — ART DEPT · MMXXVI</p>
          <h2 className={styles.closingTitle}>REVERENZA</h2>
          <p className={styles.closingTagline}>
            <em>Ocho prendas. Una reverencia a la pintura sagrada.</em>
          </p>
          <ul className={styles.closingList} aria-label="Prendas de la colección">
            {units.map((u) => (
              <li key={keyOf(u)} className={styles.closingItem} data-sealed={u.released ? undefined : 'true'}>
                <span aria-hidden="true">{u.numeral}</span>
                {u.released ? <span>{u.name}</span> : <span className={sealed.redactedInline} aria-hidden="true" />}
              </li>
            ))}
          </ul>
          <a href={collectionAnchor} className={styles.closingCta} tabIndex={isClosing ? 0 : -1}>
            Ver la colección completa <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className={styles.progress} data-visible={!isClosing && !isOpening} aria-hidden="true">
          {units.map((u, i) => (
            <div key={keyOf(u)} className={styles.progressDot} data-active={activeGarmentIdx === i} />
          ))}
        </div>

        <button
          className={styles.backBtn}
          data-visible={activeGarmentIdx > 0 || isClosing}
          onClick={scrollToTop}
          aria-label="Volver al inicio"
        >
          <span aria-hidden="true">↑</span>
        </button>
      </section>

      <div className={styles.fallback}>
        {units.map((u) => {
          const th = themeOf(u)
          return (
            <div
              key={keyOf(u)}
              className={styles.fallbackGarment}
              style={{ backgroundColor: th.bg, color: th.fg }}
            >
              {u.released ? (
                <Image
                  src={u.views.front.src}
                  width={u.views.front.width}
                  height={u.views.front.height}
                  alt={u.name}
                  className={styles.fallbackImg}
                />
              ) : (
                <div className={`${styles.fallbackImg} ${sealed.fallbackVeil}`} aria-hidden="true">
                  <span className={sealed.veilGhost}>{u.numeral}</span>
                </div>
              )}
              <div className={styles.fallbackInfo}>
                <span className={styles.fallbackName} style={{ color: th.fg }}>
                  {u.released ? u.name : u.teaser}
                </span>
                <span className={styles.fallbackColorEn}>{u.released ? u.color : ''}</span>
                <a href={anchorOf(u)} className={styles.fallbackCta} style={{ color: th.fg }}>
                  Ver ficha →
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
