'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import { garments } from '@/data/garments'
import styles from './EditorialCinema.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const E = `${BP}/editions-study`

/** English color names per garment ID (fabric color → editorial EN name). */
const COLOR_EN: Record<string, string> = {
  'blake-ancient': 'Washed Black',
  'crucifixion': 'Off White',
  'head-of-christ': 'Midnight Black',
  'saint-peter': 'Charcoal',
  'madonna': 'Slate Blue',
  'pedreria': 'Cream',
  'cortes': 'Stone',
  'mesh-negra': 'Black',
}

/** Roman numerals (1-indexed, up to VIII). */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/** Art overlay images — the painting that inspired each garment. */
const ART_SRC: Record<string, { src: string; w: number; h: number }> = {
  'blake-ancient': { src: `${BP}/reverenza/blake-ancient-art.webp`, w: 620, h: 784 },
  'crucifixion': { src: `${BP}/reverenza/crucifixion-art.webp`, w: 620, h: 784 },
  'head-of-christ': { src: `${BP}/reverenza/head-of-christ-art.webp`, w: 620, h: 784 },
  'saint-peter': { src: `${BP}/reverenza/saint-peter-art.webp`, w: 620, h: 784 },
  'madonna': { src: `${BP}/reverenza/madonna-art.webp`, w: 620, h: 784 },
  'pedreria': { src: `${BP}/reverenza/pedreria-art.webp`, w: 620, h: 784 },
}

/** The 8 main garments (no pending ones). */
const MAIN = garments.filter((g) => !g.imagesPending && g.order <= 8)

/** Scenes: 0 = hero, 1–MAIN.length = garments. */
const SCENE_COUNT = 1 + MAIN.length
const TOTAL_SVH = SCENE_COUNT * 100

function isLight(hex: string): boolean {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 > 110
}

export interface EditorialCinemaProps {
  /** ID of the section to link from the hero CTA (default '#coleccion-fichas'). */
  collectionAnchor?: string
  /**
   * When true, the hero intro scene (scene 0) is omitted — CloudAperture handles the opening.
   * Scene 0 becomes garment I; SCENE_COUNT = MAIN.length.
   */
  skipHero?: boolean
}

export function EditorialCinema({ collectionAnchor = '#coleccion-fichas', skipHero = false }: EditorialCinemaProps) {
  const sceneCount = skipHero ? MAIN.length : SCENE_COUNT
  const totalSvh = skipHero ? MAIN.length * 100 : TOTAL_SVH
  const outerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const [mounted, setMounted] = useState(false)
  const [scene, setScene] = useState(0)
  const [liveAnim, setLiveAnim] = useState(true)
  /** Current visible side per garment ID. */
  const [side, setSide] = useState<Record<string, 'front' | 'back'>>({})
  const prevScene = useRef(-1)
  const activeTweens = useRef<gsap.core.Tween[]>([])
  const introPlayed = useRef(false)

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
      setScene(Math.min(Math.floor((scrolled / scrollable) * sceneCount), sceneCount - 1))
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      delete outer.dataset.active
      window.removeEventListener('scroll', update)
    }
    // sceneCount is derived from skipHero, both stable after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Pause when off-screen ───────────────────────────────────────────────
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const io = new IntersectionObserver(([e]) => setLiveAnim(e.isIntersecting))
    io.observe(stage)
    return () => io.disconnect()
  }, [])

  // ── Hero entrance animation (once, only when hero is not skipped) ────────
  useEffect(() => {
    if (skipHero) return
    const stage = stageRef.current
    if (!stage || introPlayed.current) return
    introPlayed.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const { gsap } = getGsap()
    const q = gsap.utils.selector(stage)

    gsap.fromTo(q('[data-anim="cloud-far"]'), { opacity: 0, xPercent: 6 }, { opacity: 0.32, xPercent: 0, duration: 2.8, delay: 0.2, ease: 'power2.out' })
    gsap.fromTo(q('[data-anim="cloud-mid"]'), { opacity: 0, xPercent: -5 }, { opacity: 0.24, xPercent: 0, duration: 2.4, delay: 0.6, ease: 'power2.out' })
    gsap.fromTo(q('[data-anim="glow"]'), { opacity: 0 }, { opacity: 0.35, duration: 2, delay: 1.0, ease: 'power1.out' })
    gsap.fromTo(q('[data-anim="kicker"]'), { opacity: 0, yPercent: 6 }, { opacity: 1, yPercent: 0, duration: 1, delay: 1.6, ease: 'power3.out' })
    gsap.fromTo(q('[data-anim="title"]'), { opacity: 0, yPercent: 10 }, { opacity: 1, yPercent: 0, duration: 1.6, delay: 1.9, ease: 'power3.out' })
    gsap.fromTo(q('[data-anim="subline"]'), { opacity: 0, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 1.2, delay: 2.7, ease: 'power3.out' })
    gsap.fromTo(q('[data-anim="hint"]'), { opacity: 0 }, { opacity: 0.6, duration: 1, delay: 3.3, ease: 'power2.out' })
    // skipHero is stable after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

    activeTweens.current.forEach((t) => t.kill())
    activeTweens.current = []

    // Snap all slots to their correct opacity immediately
    MAIN.forEach((g, i) => {
      const el = q(`[data-garment="${g.id}"]`)
      if (el.length) gsap.set(el, { opacity: scene - 1 === i ? 1 : 0, yPercent: 0 })
    })

    if (prev < 0 || reduced) return

    // Animate current garment entrance
    if (scene >= 1 && scene <= MAIN.length) {
      const g = MAIN[scene - 1]
      const el = q(`[data-garment="${g.id}"]`)
      if (el.length) {
        const fwd = scene > prev
        gsap.set(el, { opacity: 0, yPercent: fwd ? 10 : -10 })
        activeTweens.current.push(
          gsap.to(el, { opacity: 1, yPercent: 0, duration: 0.65, delay: 0.08, ease: 'power2.out' }),
        )
      }
    }
  }, [scene])

  const garmentIdx = skipHero
    ? scene >= 0 && scene < MAIN.length ? scene : -1
    : scene >= 1 && scene <= MAIN.length ? scene - 1 : -1
  const activeGarment = garmentIdx >= 0 ? MAIN[garmentIdx] : null
  const isHero = !skipHero && scene === 0
  const isGarment = !isHero

  const stageBg = isHero ? '#16110c' : (activeGarment?.theme.bg ?? '#16110c')
  const lightBg = !activeGarment || isHero || isLight(activeGarment.theme.bg)
  const fgColor = isHero ? 'var(--bone)' : (activeGarment?.theme.fg ?? 'var(--bone)')
  const accentGlow = activeGarment ? activeGarment.theme.accent + '44' : 'rgba(255,207,122,0.2)'

  const toggleSide = useCallback((id: string) => {
    setSide((prev) => ({ ...prev, [id]: prev[id] === 'back' ? 'front' : 'back' }))
  }, [])

  const scrollToTop = useCallback(() => {
    outerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      style={{ '--total-svh': totalSvh } as CSSProperties}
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
        aria-label="REVERENZA — Presentación de la colección"
      >
        {/* ── Background ── */}
        <div className={styles.bg} aria-hidden="true">
          {/* Sky texture */}
          <div className={styles.skyA} style={{ opacity: isHero ? 0 : lightBg ? 0.16 : 0.07 }}>
            <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" priority className={styles.bgImg} />
            <Image src={`${E}/sky-a-fill.webp`} alt="" fill sizes="100vw" priority className={styles.bgImg} />
          </div>
          <div className={styles.skyB} style={{ opacity: !lightBg && !isHero ? 0.2 : 0 }}>
            <Image src={`${E}/sky-b.webp`} alt="" fill sizes="100vw" className={styles.bgImg} />
          </div>

          {/* Hero clouds */}
          <div className={styles.cloud1} data-anim="cloud-far" style={{ opacity: isHero ? 0.32 : 0 }}>
            <Image src={`${E}/cloud-1.webp`} alt="" fill sizes="100vw" priority className={styles.cloudImg} />
          </div>
          <div className={styles.cloud2} data-anim="cloud-mid" style={{ opacity: isHero ? 0.24 : 0 }}>
            <Image src={`${E}/cloud-2.webp`} alt="" fill sizes="100vw" priority className={styles.cloudImg} />
          </div>
          <div className={styles.warmGlow} data-anim="glow" style={{ opacity: isHero ? 0.35 : 0 }} />

          {/* Per-garment accent glow */}
          <div className={styles.accentGlow} style={{ opacity: isGarment ? 0.9 : 0 }} />

          {/* Art overlays — one per garment, only visible for active */}
          {MAIN.map((g) => {
            const art = ART_SRC[g.id]
            if (!art) return null
            return (
              <div
                key={g.id}
                className={styles.artOverlay}
                data-active={mounted && activeGarment?.id === g.id}
                data-layout={g.presentation.layout}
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

          <div className={styles.shade} />
          <div className={styles.scrim} />
        </div>

        {/* ── Hero (omitted when skipHero=true; CloudAperture handles that) ── */}
        {!skipHero && <div
          className={styles.heroWrap}
          style={{ opacity: isHero ? 1 : 0, pointerEvents: isHero ? 'auto' : 'none' }}
          aria-hidden={!isHero}
        >
          <p className={styles.heroKicker} data-anim="kicker">
            MNFSTO — ART DEPT · MMXXVI
          </p>
          <h1 className={styles.heroTitle} data-anim="title">
            REVERENZA
          </h1>
          <p className={styles.heroSubline} data-anim="subline">
            Eight garments. A reverence to sacred painting.
          </p>
          <a
            href={collectionAnchor}
            className={styles.heroCta}
            data-anim="hint"
            aria-label="Discover the collection"
          >
            Discover the collection ↓
          </a>
        </div>}

        {/* ── Garment slots ── */}
        <div
          className={styles.garmentArea}
          aria-live="polite"
          aria-atomic="true"
        >
          {MAIN.map((g, i) => {
            const active = garmentIdx === i
            const currentSide = side[g.id] ?? 'front'
            const roman = g.presentation.plate?.numeral ?? ROMAN[i]
            const colorEn = COLOR_EN[g.id] ?? ''
            const frontImg = g.views.front
            const backImg = g.views.back
            const currentAr =
              currentSide === 'front'
                ? frontImg.width / frontImg.height
                : backImg.width / backImg.height

            return (
              <div
                key={g.id}
                className={styles.garmentSlot}
                data-garment={g.id}
                data-active={active}
                data-layout={g.presentation.layout}
                aria-hidden={!active}
              >
                {/* Roman numeral ghost */}
                <span className={styles.numeral} aria-hidden="true">{roman}</span>

                {/* Garment image */}
                <div className={styles.garmentFigure}>
                  <div
                    className={styles.garmentImgWrap}
                    style={{ '--ar': currentAr } as CSSProperties}
                  >
                    {/* Front */}
                    <Image
                      className={styles.garmentImg}
                      src={frontImg.src}
                      width={frontImg.width}
                      height={frontImg.height}
                      alt={active ? `${g.name} — frente` : ''}
                      priority={i === 0}
                      draggable={false}
                      data-side="front"
                      data-visible={currentSide === 'front'}
                    />
                    {/* Back */}
                    <Image
                      className={styles.garmentImg}
                      src={backImg.src}
                      width={backImg.width}
                      height={backImg.height}
                      alt={active ? `${g.name} — espalda` : ''}
                      draggable={false}
                      data-side="back"
                      data-visible={currentSide === 'back'}
                    />
                  </div>
                </div>

                {/* Info + CTA */}
                <div className={styles.garmentInfo}>
                  <span className={styles.infoRule} aria-hidden="true" />
                  <div className={styles.garmentMeta}>
                    <span className={styles.garmentNum}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={styles.metaDivider} aria-hidden="true">—</span>
                    <span className={styles.garmentColorEn}>{colorEn}</span>
                  </div>
                  <h2 className={styles.garmentName}>{g.name}</h2>
                  <div className={styles.garmentActions}>
                    <a
                      href={`#prenda-${g.id}`}
                      className={styles.ctaSeeDetails}
                      tabIndex={active ? 0 : -1}
                    >
                      See details <span aria-hidden="true">→</span>
                    </a>
                    <button
                      className={styles.flipBtn}
                      onClick={() => toggleSide(g.id)}
                      aria-label={
                        currentSide === 'front'
                          ? `${g.name}: show back`
                          : `${g.name}: show front`
                      }
                      aria-pressed={currentSide === 'back'}
                      tabIndex={active ? 0 : -1}
                    >
                      {currentSide === 'front' ? 'Back ↺' : 'Front ↺'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Progress dots ── */}
        <div className={styles.progress} data-visible={!isHero} aria-hidden="true">
          {MAIN.map((g, i) => (
            <div key={g.id} className={styles.progressDot} data-active={garmentIdx === i} />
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
        {!skipHero && (
          <div className={styles.fallbackHero}>
            <h1 className={styles.fallbackTitle}>REVERENZA</h1>
            <p className={styles.fallbackBrand}>MNFSTO — ART DEPT</p>
          </div>
        )}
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
