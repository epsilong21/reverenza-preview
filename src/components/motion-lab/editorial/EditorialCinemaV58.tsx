'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { garments } from '@/data/garments'
import styles from './EditorialCinemaV58.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const E  = `${BP}/editions-study`

const COLOR_EN: Record<string, string> = {
  'blake-ancient':  'Washed Black',
  'crucifixion':    'Off White',
  'head-of-christ': 'Midnight Black',
  'saint-peter':    'Charcoal',
  'madonna':        'Slate Blue',
  'pedreria':       'Cream',
  'cortes':         'Stone',
  'mesh-negra':     'Black',
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

const ART_SRC: Record<string, { src: string; w: number; h: number }> = {
  'blake-ancient':  { src: `${BP}/reverenza/blake-ancient-art.webp`,  w: 620, h: 784 },
  'crucifixion':    { src: `${BP}/reverenza/crucifixion-art.webp`,    w: 620, h: 784 },
  'head-of-christ': { src: `${BP}/reverenza/head-of-christ-art.webp`, w: 620, h: 784 },
  'saint-peter':    { src: `${BP}/reverenza/saint-peter-art.webp`,    w: 620, h: 784 },
  'madonna':        { src: `${BP}/reverenza/madonna-art.webp`,        w: 620, h: 784 },
  'pedreria':       { src: `${BP}/reverenza/pedreria-art.webp`,       w: 620, h: 784 },
}

const MAIN = garments.filter((g) => !g.imagesPending && g.order <= 8)

const TOTAL_SVH   = 1800
const TOTAL_UNITS = MAIN.length + 1 // 9: 8 garments + 1 closing

interface ChapterConfig {
  lightX: string
  lightY: string
  lightColor: string
  lightRadius: string
}

const CHAPTERS: Record<string, ChapterConfig> = {
  'blake-ancient':  { lightX: '72%', lightY: '12%', lightColor: 'rgba(220,170,60,0.32)',  lightRadius: '65% 55%' },
  'crucifixion':    { lightX: '28%', lightY: '18%', lightColor: 'rgba(190,70,30,0.26)',   lightRadius: '55% 50%' },
  'head-of-christ': { lightX: '76%', lightY: '28%', lightColor: 'rgba(210,130,50,0.28)',  lightRadius: '52% 58%' },
  'saint-peter':    { lightX: '50%', lightY: '8%',  lightColor: 'rgba(170,155,110,0.22)', lightRadius: '62% 42%' },
  'madonna':        { lightX: '32%', lightY: '18%', lightColor: 'rgba(90,140,190,0.20)',  lightRadius: '58% 50%' },
  'pedreria':       { lightX: '68%', lightY: '12%', lightColor: 'rgba(230,210,160,0.25)', lightRadius: '65% 48%' },
  'cortes':         { lightX: '55%', lightY: '18%', lightColor: 'rgba(190,170,140,0.20)', lightRadius: '52% 48%' },
  'mesh-negra':     { lightX: '50%', lightY: '12%', lightColor: 'rgba(170,185,200,0.18)', lightRadius: '58% 50%' },
}

const CLOSING_CHAPTER: ChapterConfig = {
  lightX: '50%', lightY: '20%', lightColor: 'rgba(200,165,70,0.12)', lightRadius: '62% 42%',
}

function isLight(hex: string): boolean {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 > 110
}

export interface EditorialCinemaV57Props {
  collectionAnchor?: string
}

export function EditorialCinemaV58({
  collectionAnchor = '#coleccion-fichas',
}: EditorialCinemaV57Props) {
  const outerRef      = useRef<HTMLDivElement>(null)
  const stageRef      = useRef<HTMLElement>(null)
  const lightLayerRef = useRef<HTMLDivElement>(null)
  const closingRef    = useRef<HTMLDivElement>(null)
  const coverFadeRef  = useRef<HTMLDivElement>(null)

  const slotRefs = useRef<(HTMLElement | null)[]>(MAIN.map(() => null))
  const flipRefs = useRef<(HTMLElement | null)[]>(MAIN.map(() => null))
  const artRefs  = useRef<(HTMLElement | null)[]>(MAIN.map(() => null))

  const [mounted,          setMounted]          = useState(false)
  const [activeGarmentIdx, setActiveGarmentIdx] = useState(-1)
  const [isClosing,        setIsClosing]        = useState(false)

  const isLiveRef    = useRef(false)
  const rafRef       = useRef<number | null>(null)
  const activeIdxRef = useRef(-1)
  const isClosingRef = useRef(false)

  useEffect(() => { setMounted(true) }, []) // eslint-disable-line react-hooks/set-state-in-effect

  useEffect(() => {
    isLiveRef.current = true

    const IN_FADE    = 0.12
    const OUT_FADE   = 0.12
    const FLIP_START = 0.40
    const FLIP_RANGE = 0.25

    function tick() {
      if (!isLiveRef.current) { rafRef.current = null; return }

      const outer = outerRef.current
      if (!outer) { rafRef.current = requestAnimationFrame(tick); return }

      const scrolled        = Math.max(0, -outer.getBoundingClientRect().top)
      const totalScrollable = outer.scrollHeight - window.innerHeight
      const progress        = totalScrollable > 0 ? Math.min(1, scrolled / totalScrollable) : 0
      const garmentFloat    = progress * TOTAL_UNITS
      const isClosingNow    = garmentFloat >= MAIN.length
      const activeIdx       = isClosingNow
        ? -1
        : Math.min(Math.floor(garmentFloat), MAIN.length - 1)

      if (activeIdx !== activeIdxRef.current) {
        activeIdxRef.current = activeIdx
        setActiveGarmentIdx(activeIdx)
      }
      if (isClosingNow !== isClosingRef.current) {
        isClosingRef.current = isClosingNow
        setIsClosing(isClosingNow)
      }

      for (let i = 0; i < MAIN.length; i++) {
        const slotEl = slotRefs.current[i]
        const flipEl = flipRefs.current[i]
        if (!slotEl || !flipEl) continue

        const gProgress = Math.max(0, Math.min(1, garmentFloat - i))
        const opacity   = Math.max(0, Math.min(gProgress / IN_FADE, (1 - gProgress) / OUT_FADE, 1))
        const yPct      = (1 - Math.min(1, gProgress / IN_FADE)) * 2.5

        slotEl.style.opacity = opacity.toFixed(3)
        slotEl.style.setProperty('--slot-ty', `${yPct.toFixed(2)}%`)

        const phase = gProgress < FLIP_START ? 'front'
          : gProgress < (FLIP_START + FLIP_RANGE) ? 'flipping'
          : 'back'
        if (slotEl.dataset.phase !== phase) slotEl.dataset.phase = phase

        const fp = Math.max(0, Math.min(1, (gProgress - FLIP_START) / FLIP_RANGE))
        flipEl.style.setProperty('--ry', `${(fp * 180).toFixed(2)}deg`)

        const artEl = artRefs.current[i]
        if (artEl) {
          const artOp = Math.max(0, Math.min(gProgress / 0.12, (1 - gProgress) / 0.12, 1))
          artEl.style.opacity   = artOp.toFixed(3)
          artEl.style.transform = `translateY(${((gProgress - 0.5) * 5).toFixed(2)}%)`
        }
      }

      const closingEl = closingRef.current
      if (closingEl) {
        const cp = Math.max(0, garmentFloat - MAIN.length)
        closingEl.style.opacity = Math.min(1, cp / IN_FADE).toFixed(3)
      }

      // Cover fade: hides EditorialCinema during the CloudApertureV57 overlap.
      // Fades 0.005→0.040 so it clears before Blake's flip starts (gProgress 0.40 = progress 0.044).
      // Blake's front face is fully visible when the cover lifts.
      const coverEl = coverFadeRef.current
      if (coverEl) {
        const coverOp = Math.max(0, Math.min(1, 1 - (progress - 0.005) / 0.035))
        coverEl.style.opacity = coverOp.toFixed(3)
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
    const stage   = stageRef.current
    const lightEl = lightLayerRef.current
    if (!stage || !mounted) return

    const g  = activeGarmentIdx >= 0 ? MAIN[activeGarmentIdx] : null
    const ch = g ? CHAPTERS[g.id] : CLOSING_CHAPTER

    stage.style.backgroundColor = g ? g.theme.bg : isClosingRef.current ? '#1a1310' : MAIN[0].theme.bg
    stage.style.setProperty('--fg',           g ? g.theme.fg      : 'var(--bone, #ece6d8)')
    stage.style.setProperty('--accent',       g ? g.theme.accent  : '#c4a35a')
    stage.style.setProperty('--accent-muted', g ? `${g.theme.accent}44` : 'rgba(196,163,90,0.26)')

    if (lightEl) {
      lightEl.style.background =
        `radial-gradient(ellipse ${ch.lightRadius} at ${ch.lightX} ${ch.lightY}, ${ch.lightColor} 0%, transparent 70%)`
    }
  }, [activeGarmentIdx, mounted])

  const activeGarment = activeGarmentIdx >= 0 ? MAIN[activeGarmentIdx] : null
  const lightBg = !isClosing && activeGarment !== null && isLight(activeGarment.theme.bg)

  const scrollToTop = useCallback(() => {
    outerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      style={{ '--total-svh': TOTAL_SVH } as CSSProperties}
    >
      <section
        ref={stageRef}
        className={styles.stage}
        aria-label="REVERENZA — Colección"
      >
        {/* Atmospheric background textures */}
        <div className={styles.bg} aria-hidden="true">
          <div className={styles.skyA} style={{ opacity: lightBg ? 0.14 : 0.07 }}>
            <Image src={`${E}/sky-a.webp`}      alt="" fill sizes="100vw" priority className={styles.bgImg} />
            <Image src={`${E}/sky-a-fill.webp`} alt="" fill sizes="100vw" priority className={styles.bgImg} />
          </div>
          <div className={styles.skyB} style={{ opacity: !lightBg ? 0.18 : 0 }}>
            <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.bgImg} />
          </div>
        </div>

        {/* Directional light — gradient updated per garment */}
        <div ref={lightLayerRef} className={styles.lightLayer} aria-hidden="true" />

        {/* Theater framing */}
        <div className={styles.stageCeiling} aria-hidden="true" />
        <div className={styles.stageFloor}   aria-hidden="true" />
        <div className={styles.stageSidesL}  aria-hidden="true" />
        <div className={styles.stageSidesR}  aria-hidden="true" />

        {/* Art overlays — opacity and translateY driven by RAF */}
        {MAIN.map((g, i) => {
          const art = ART_SRC[g.id]
          if (!art) return null
          return (
            <div
              key={g.id}
              ref={(el) => { artRefs.current[i] = el }}
              className={styles.artOverlay}
              data-layout={g.presentation.layout}
              data-light-bg={isLight(g.theme.bg) ? 'true' : 'false'}
              aria-hidden="true"
            >
              <Image
                src={art.src}
                width={art.w}
                height={art.h}
                alt=""
                className={styles.artImg}
                draggable={false}
                sizes="45vw"
              />
            </div>
          )
        })}

        {/* Garment slots */}
        <div className={styles.garmentArea} aria-live="polite" aria-atomic="true">
          {MAIN.map((g, i) => {
            const roman   = g.presentation.plate?.numeral ?? ROMAN[i]
            const colorEn = COLOR_EN[g.id] ?? ''
            const cardAr  = (g.views.front.width / g.views.front.height).toFixed(3)

            return (
              <div
                key={g.id}
                ref={(el) => { if (el) slotRefs.current[i] = el }}
                className={styles.garmentSlot}
                data-garment={g.id}
                data-layout={g.presentation.layout}
                data-phase="front"
                aria-hidden={!mounted || activeGarmentIdx !== i}
              >
                <span className={styles.numeral} aria-hidden="true">{roman}</span>
                <div className={styles.groundShadow} aria-hidden="true" />

                <div className={styles.garmentFigure} aria-hidden="true">
                  <div className={styles.perspectiveWrap}>
                    <div
                      ref={(el) => { if (el) flipRefs.current[i] = el }}
                      className={styles.flipCard}
                      style={{ '--card-ar': cardAr } as CSSProperties}
                    >
                      <div className={styles.flipFace} data-side="front">
                        <Image
                          src={g.views.front.src}
                          width={g.views.front.width}
                          height={g.views.front.height}
                          alt={`${g.name} — front`}
                          className={styles.garmentImg}
                          priority={i === 0}
                          draggable={false}
                          sizes="(max-width: 699px) 80vw, (max-width: 1440px) 50vw, 44vw"
                        />
                      </div>
                      <div className={styles.flipFace} data-side="back">
                        <Image
                          src={g.views.back.src}
                          width={g.views.back.width}
                          height={g.views.back.height}
                          alt={`${g.name} — back`}
                          className={styles.garmentImg}
                          draggable={false}
                          sizes="(max-width: 699px) 80vw, (max-width: 1440px) 50vw, 44vw"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.garmentInfo}>
                  <span className={styles.infoRule} aria-hidden="true" />
                  <div className={styles.garmentMeta}>
                    <span className={styles.garmentNum}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={styles.metaDivider} aria-hidden="true">—</span>
                    <span className={styles.garmentColorEn}>{colorEn}</span>
                  </div>
                  <h2 className={styles.garmentName}>{g.name}</h2>
                  <p className={styles.phaseHint}     aria-hidden="true">Scroll to reveal back</p>
                  <p className={styles.phaseHintBack}  aria-hidden="true">Back view</p>
                  <span className="sr-only">{g.name}, {colorEn}</span>
                  <div className={styles.garmentActions}>
                    <a
                      href={`#prenda-${g.id}`}
                      className={styles.ctaSeeDetails}
                      tabIndex={mounted && activeGarmentIdx === i ? 0 : -1}
                      aria-label={`See details for ${g.name}`}
                    >
                      See details <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Closing scene */}
        <div
          ref={closingRef}
          className={styles.closingScene}
          aria-hidden={!isClosing}
          style={{ pointerEvents: isClosing ? 'auto' : 'none' }}
        >
          <p className={styles.closingKicker}>MNFSTO — ART DEPT · MMXXVI</p>
          <h2 className={styles.closingTitle}>REVERENZA</h2>
          <p className={styles.closingTagline}>
            <em>Eight garments. A reverence to sacred painting.</em>
          </p>
          <ul className={styles.closingList} aria-label="Garments in this collection">
            {MAIN.map((g, i) => (
              <li key={g.id} className={styles.closingItem}>
                <span aria-hidden="true">{ROMAN[i]}</span>
                <span>{g.name}</span>
              </li>
            ))}
          </ul>
          <a
            href={collectionAnchor}
            className={styles.closingCta}
            tabIndex={isClosing ? 0 : -1}
          >
            See the full collection <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* Progress dots */}
        <div className={styles.progress} data-visible={!isClosing} aria-hidden="true">
          {MAIN.map((g, i) => (
            <div
              key={g.id}
              className={styles.progressDot}
              data-active={activeGarmentIdx === i}
            />
          ))}
        </div>

        <button
          className={styles.backBtn}
          data-visible={activeGarmentIdx > 0 || isClosing}
          onClick={scrollToTop}
          aria-label="Back to top"
        >
          <span aria-hidden="true">↑</span>
        </button>

        {/* V58: cover fade — solid #d8c9a4 during CloudApertureV57 overlap, fades out at progress 0.005-0.040 */}
        <div ref={coverFadeRef} className={styles.coverFade} aria-hidden="true" />
      </section>

      {/* Static fallback (no-JS, shown via @media scripting: none in CSS) */}
      <div className={styles.fallback}>
        {MAIN.map((g) => (
          <div
            key={g.id}
            className={styles.fallbackGarment}
            style={{ backgroundColor: g.theme.bg, color: g.theme.fg }}
          >
            <Image
              src={g.views.front.src}
              width={g.views.front.width}
              height={g.views.front.height}
              alt={g.name}
              className={styles.fallbackImg}
            />
            <div className={styles.fallbackInfo}>
              <span className={styles.fallbackName} style={{ color: g.theme.fg }}>{g.name}</span>
              <span className={styles.fallbackColorEn}>{COLOR_EN[g.id]}</span>
              <a
                href={`#prenda-${g.id}`}
                className={styles.fallbackCta}
                style={{ color: g.theme.fg }}
              >
                See details →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
