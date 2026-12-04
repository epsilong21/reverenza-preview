'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import { garments } from '@/data/garments'
import styles from './EditorialCinemaV54.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const E  = `${BP}/editions-study`

/** English color names per garment ID. */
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

/** Art overlay images per garment. */
const ART_SRC: Record<string, { src: string; w: number; h: number }> = {
  'blake-ancient':  { src: `${BP}/reverenza/blake-ancient-art.webp`,  w: 620, h: 784 },
  'crucifixion':    { src: `${BP}/reverenza/crucifixion-art.webp`,    w: 620, h: 784 },
  'head-of-christ': { src: `${BP}/reverenza/head-of-christ-art.webp`, w: 620, h: 784 },
  'saint-peter':    { src: `${BP}/reverenza/saint-peter-art.webp`,    w: 620, h: 784 },
  'madonna':        { src: `${BP}/reverenza/madonna-art.webp`,        w: 620, h: 784 },
  'pedreria':       { src: `${BP}/reverenza/pedreria-art.webp`,       w: 620, h: 784 },
}

/** 8 main garments (no pending ones). */
const MAIN = garments.filter((g) => !g.imagesPending && g.order <= 8)

/**
 * Phase scheme (V54):
 *   8 garments × 2 phases (front + back) = 16 phase scenes
 *   + 1 closing scene = 17 total
 *   Each phase = 100svh scroll range → 1700svh outer container.
 */
const PHASE_COUNT  = MAIN.length * 2  // 16
const SCENE_COUNT  = PHASE_COUNT + 1  // 17 (closing)
const TOTAL_SVH    = SCENE_COUNT * 100 // 1700

function isLight(hex: string): boolean {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 > 110
}

export interface EditorialCinemaV54Props {
  collectionAnchor?: string
}

export function EditorialCinemaV54({ collectionAnchor = '#coleccion-fichas' }: EditorialCinemaV54Props) {
  const outerRef   = useRef<HTMLDivElement>(null)
  const stageRef   = useRef<HTMLElement>(null)
  const [mounted, setMounted]   = useState(false)
  const [scene,   setScene]     = useState(0)
  const [liveAnim, setLiveAnim] = useState(true)
  const prevScene    = useRef(-1)
  const prevGarment  = useRef(-1)
  const activeTweens = useRef<gsap.core.Tween[]>([])

  // ── Scroll tracking ──────────────────────────────────────────────────────
  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return
    outer.dataset.active = 'true'
    setMounted(true)

    const update = () => {
      const scrollable = outer.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      const scrolled = Math.max(0, -outer.getBoundingClientRect().top)
      setScene(Math.min(Math.floor((scrolled / scrollable) * SCENE_COUNT), SCENE_COUNT - 1))
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      delete outer.dataset.active
      window.removeEventListener('scroll', update)
    }
  }, [])

  // ── Pause when off-screen ───────────────────────────────────────────────
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const io = new IntersectionObserver(([e]) => setLiveAnim(e.isIntersecting))
    io.observe(stage)
    return () => io.disconnect()
  }, [])

  // ── Per-scene transitions ────────────────────────────────────────────────
  useEffect(() => {
    const prev = prevScene.current
    prevScene.current = scene
    if (prev === scene) return

    const stage = stageRef.current
    if (!stage) return

    const { gsap } = getGsap()
    const q = gsap.utils.selector(stage)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const isClosing   = scene >= PHASE_COUNT
    const garmentIdx  = isClosing ? -1 : Math.floor(scene / 2)
    const prevGarmentIdx = prev < 0 ? -1 : (prev >= PHASE_COUNT ? -1 : Math.floor(prev / 2))
    const isPhaseChange  = garmentIdx !== -1 && garmentIdx === prevGarmentIdx

    prevGarment.current = garmentIdx

    // If only phase changed (front → back for same garment), CSS handles the image swap.
    // Only run GSAP if the active garment itself changed.
    if (isPhaseChange) return

    activeTweens.current.forEach((t) => t.kill())
    activeTweens.current = []

    // Snap all slots to 0 opacity
    MAIN.forEach((g) => {
      const el = q(`[data-garment="${g.id}"]`)
      if (el.length) gsap.set(el, { opacity: 0, yPercent: 0 })
    })
    // Snap closing scene
    const closingEl = q('[data-closing]')
    if (closingEl.length) gsap.set(closingEl, { opacity: isClosing ? 0 : 0 })

    if (prev < 0 || reduced) {
      // Instant reveal on first render or reduced-motion
      if (isClosing) {
        if (closingEl.length) gsap.set(closingEl, { opacity: 1 })
      } else if (garmentIdx >= 0) {
        const el = q(`[data-garment="${MAIN[garmentIdx].id}"]`)
        if (el.length) gsap.set(el, { opacity: 1 })
      }
      return
    }

    // Animate entrance
    const fwd = scene > prev
    if (isClosing) {
      if (closingEl.length) {
        activeTweens.current.push(
          gsap.to(closingEl, { opacity: 1, duration: 0.9, delay: 0.1, ease: 'power2.out' }),
        )
      }
    } else if (garmentIdx >= 0) {
      const el = q(`[data-garment="${MAIN[garmentIdx].id}"]`)
      if (el.length) {
        gsap.set(el, { opacity: 0, yPercent: fwd ? 8 : -8 })
        activeTweens.current.push(
          gsap.to(el, { opacity: 1, yPercent: 0, duration: 0.65, delay: 0.08, ease: 'power2.out' }),
        )
      }
    }
  }, [scene])

  // ── Derived state ────────────────────────────────────────────────────────
  const isClosing    = scene >= PHASE_COUNT
  const garmentIdx   = isClosing ? -1 : Math.floor(scene / 2)
  const phase        = scene % 2 === 0 ? 'front' : 'back'
  const activeGarment = garmentIdx >= 0 ? MAIN[garmentIdx] : null

  const stageBg    = isClosing ? '#0c0a09' : (activeGarment?.theme.bg ?? '#0c0a09')
  const fgColor    = isClosing ? 'var(--bone)' : (activeGarment?.theme.fg ?? 'var(--bone)')
  const accentGlow = activeGarment ? activeGarment.theme.accent + '44' : 'rgba(255,207,122,0.2)'
  const lightBg    = !isClosing && !!activeGarment && isLight(activeGarment.theme.bg)

  const scrollToTop = useCallback(() => {
    outerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      style={{ '--total-svh': TOTAL_SVH } as CSSProperties}
    >
      {/* ── Sticky stage ── */}
      <section
        ref={stageRef}
        className={styles.stage}
        style={
          mounted
            ? ({
                backgroundColor: stageBg,
                '--fg': fgColor,
                '--accent': activeGarment?.theme.accent ?? '#c4a35a',
                '--accent-glow': accentGlow,
              } as CSSProperties)
            : undefined
        }
        data-live={liveAnim}
        aria-label="REVERENZA — Colección"
      >
        {/* ── Background ── */}
        <div className={styles.bg} aria-hidden="true">
          <div className={styles.skyA} style={{ opacity: lightBg ? 0.14 : 0.07 }}>
            <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" priority className={styles.bgImg} />
            <Image src={`${E}/sky-a-fill.webp`} alt="" fill sizes="100vw" priority className={styles.bgImg} />
          </div>
          <div className={styles.skyB} style={{ opacity: !lightBg ? 0.18 : 0 }}>
            <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.bgImg} />
          </div>
          <div className={styles.accentGlow} style={{ opacity: !isClosing ? 0.9 : 0 }} />
          <div className={styles.shade} />
          <div className={styles.scrim} />
        </div>

        {/* ── Art overlays — one per garment with art ── */}
        {MAIN.map((g) => {
          const art = ART_SRC[g.id]
          if (!art) return null
          const isActiveGarment = mounted && activeGarment?.id === g.id && !isClosing
          return (
            <div
              key={g.id}
              className={styles.artOverlay}
              data-active={isActiveGarment}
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
              />
            </div>
          )
        })}

        {/* ── Garment slots ── */}
        <div className={styles.garmentArea} aria-live="polite" aria-atomic="true">
          {MAIN.map((g, i) => {
            const isActive     = garmentIdx === i
            const slotPhase    = isActive ? phase : 'front'
            const roman        = g.presentation.plate?.numeral ?? ROMAN[i]
            const colorEn      = COLOR_EN[g.id] ?? ''
            const frontImg     = g.views.front
            const backImg      = g.views.back
            const currentAr    = slotPhase === 'front'
              ? frontImg.width / frontImg.height
              : backImg.width / backImg.height

            return (
              <div
                key={g.id}
                className={styles.garmentSlot}
                data-garment={g.id}
                data-active={mounted && isActive}
                data-layout={g.presentation.layout}
                data-phase={slotPhase}
                aria-hidden={!isActive}
              >
                {/* Roman numeral ghost */}
                <span className={styles.numeral} aria-hidden="true">{roman}</span>

                {/* Full-stage garment figure */}
                <div className={styles.garmentFigure} aria-hidden="true">
                  <div
                    className={styles.garmentImgWrap}
                    style={{ '--ar': currentAr } as CSSProperties}
                  >
                    <Image
                      className={styles.garmentImg}
                      src={frontImg.src}
                      width={frontImg.width}
                      height={frontImg.height}
                      alt={isActive ? `${g.name} — front` : ''}
                      priority={i === 0}
                      draggable={false}
                      data-side="front"
                    />
                    <Image
                      className={styles.garmentImg}
                      src={backImg.src}
                      width={backImg.width}
                      height={backImg.height}
                      alt={isActive ? `${g.name} — back` : ''}
                      draggable={false}
                      data-side="back"
                    />
                  </div>
                </div>

                {/* Info overlay — absolute bottom */}
                <div className={styles.garmentInfo}>
                  <span className={styles.infoRule} aria-hidden="true" />
                  <div className={styles.garmentMeta}>
                    <span className={styles.garmentNum}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={styles.metaDivider} aria-hidden="true">—</span>
                    <span className={styles.garmentColorEn}>{colorEn}</span>
                  </div>
                  <h2 className={styles.garmentName}>{g.name}</h2>
                  {/* Scroll-to-reveal hint (front phase only) */}
                  <p className={styles.phaseHint} aria-hidden="true">
                    Scroll to reveal back
                  </p>
                  {/* Back phase: screen-reader announcement */}
                  <span className="sr-only">
                    {slotPhase === 'back' ? 'Back view' : 'Front view'}
                  </span>
                  <div className={styles.garmentActions}>
                    <a
                      href={`#prenda-${g.id}`}
                      className={styles.ctaSeeDetails}
                      tabIndex={isActive ? 0 : -1}
                    >
                      See details <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Closing scene ── */}
        <div
          className={styles.closingScene}
          data-active={mounted && isClosing}
          data-closing
          aria-hidden={!isClosing}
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

        {/* ── Progress dots (one per garment, not per phase) ── */}
        <div className={styles.progress} data-visible={!isClosing} aria-hidden="true">
          {MAIN.map((g, i) => (
            <div
              key={g.id}
              className={styles.progressDot}
              data-active={garmentIdx === i}
            />
          ))}
        </div>

        {/* ── Back to top ── */}
        <button
          className={styles.backBtn}
          data-visible={scene > 0}
          onClick={scrollToTop}
          aria-label="Back to top"
        >
          <span aria-hidden="true">↑</span>
        </button>
      </section>

      {/* ── Static fallback (no JS) ── */}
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
              <span className={styles.fallbackName}>{g.name}</span>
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
