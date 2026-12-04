'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import { garments, OFFICIAL_TOTAL } from '@/data/garments'
import { IS_PRESENTATION } from '@/lib/mode'
import styles from './CinematicOpening.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const E = `${BP}/editions-study`

const STAMP_ART: Record<string, { src: string; w: number; h: number }> = {
  'blake-ancient': { src: `${BP}/reverenza/blake-ancient-art.webp`, w: 620, h: 784 },
  crucifixion: { src: `${BP}/reverenza/crucifixion-art.webp`, w: 620, h: 784 },
  'head-of-christ': { src: `${BP}/reverenza/head-of-christ-art.webp`, w: 620, h: 784 },
  'saint-peter': { src: `${BP}/reverenza/saint-peter-art.webp`, w: 620, h: 784 },
  madonna: { src: `${BP}/reverenza/madonna-art.webp`, w: 620, h: 784 },
  pedreria: { src: `${BP}/reverenza/pedreria-art.webp`, w: 620, h: 784 },
}

const BOARDS = [
  { id: 'blake', name: 'Blake', src: `${BP}/prototype/blake.webp`, w: 912, h: 225 },
  { id: 'bacon', name: 'Bacon', src: `${BP}/prototype/bacon.webp`, w: 846, h: 210 },
  { id: 'medusa', name: 'Medusa', src: `${BP}/prototype/medusa.webp`, w: 880, h: 212 },
  { id: 'basquiat', name: 'Basquiat', src: `${BP}/prototype/basquiat.webp`, w: 928, h: 221 },
]

// scene 0 = intro (atmosphere + title)
// scene 1-9 = garments
// scene 10 = boards
const SCENE_COUNT = 11
const SCENE_SVH = 100 // each scene ≈ 100svh
const TOTAL_SVH = SCENE_COUNT * SCENE_SVH

/** Returns true if the hex color has a light luminosity (use sky-a). */
function isLight(hex: string): boolean {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 > 110
}

export interface CinematicOpeningProps {
  cta?: { href: string; label: string }
}

export function CinematicOpening({ cta }: CinematicOpeningProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const [mounted, setMounted] = useState(false)
  const [scene, setScene] = useState(0)
  const prevSceneRef = useRef(-1)
  const introPlayedRef = useRef(false)
  const activeTweensRef = useRef<gsap.core.Tween[]>([])
  const [liveAnim, setLiveAnim] = useState(true)

  // Scroll tracking: maps scroll position to scene index
  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return

    // Activate stage (show stage, hide fallback)
    outer.dataset.active = 'true'
    setMounted(true)

    const update = () => {
      const scrollable = outer.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      const scrolled = Math.max(0, -outer.getBoundingClientRect().top)
      const progress = Math.min(scrolled / scrollable, 1)
      const rawScene = progress * SCENE_COUNT
      setScene(Math.min(Math.floor(rawScene), SCENE_COUNT - 1))
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      delete outer.dataset.active
      window.removeEventListener('scroll', update)
    }
  }, [])

  // Pause animations when stage is not visible
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const io = new IntersectionObserver(([e]) => setLiveAnim(e.isIntersecting))
    io.observe(stage)
    return () => io.disconnect()
  }, [])

  // Intro GSAP animation: atmospheric cloud entrance → title reveal (plays once on mount)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || introPlayedRef.current) return
    introPlayedRef.current = true

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const { gsap } = getGsap()
    const q = gsap.utils.selector(stage)

    // 1. Far clouds drift in from right — luminous sky foundation
    gsap.fromTo(
      q('[data-anim="cloud-far"]'),
      { opacity: 0, xPercent: 6, scale: 1.12 },
      { opacity: 0.32, xPercent: 0, scale: 1.04, duration: 2.8, delay: 0.2, ease: 'power2.out' },
    )
    // 2. Mid clouds drift in from left — pink cloud mass
    gsap.fromTo(
      q('[data-anim="cloud-mid"]'),
      { opacity: 0, xPercent: -5, scale: 1.06 },
      { opacity: 0.24, xPercent: 0, scale: 1.0, duration: 2.4, delay: 0.6, ease: 'power2.out' },
    )
    // 3. Subtle warm accent
    gsap.fromTo(
      q('[data-anim="glow"]'),
      { opacity: 0 },
      { opacity: 0.35, duration: 2, delay: 1.0, ease: 'power1.out' },
    )
    // 4. Near clouds drift in from bottom — most texture
    gsap.fromTo(
      q('[data-anim="cloud-near"]'),
      { opacity: 0, yPercent: 4, scale: 1.04 },
      { opacity: 0.28, yPercent: 0, scale: 1.0, duration: 2, delay: 1.4, ease: 'power2.out' },
    )
    // 6. Title emerges through the atmosphere
    gsap.fromTo(
      q('[data-anim="title"]'),
      { opacity: 0, yPercent: 10 },
      { opacity: 1, yPercent: 0, duration: 1.6, delay: 2.0, ease: 'power3.out' },
    )
    gsap.fromTo(
      q('[data-anim="brand"]'),
      { opacity: 0, yPercent: 8 },
      { opacity: 1, yPercent: 0, duration: 1.2, delay: 2.8, ease: 'power3.out' },
    )
    gsap.fromTo(
      q('[data-anim="hint"]'),
      { opacity: 0 },
      { opacity: 0.6, duration: 1, delay: 3.6, ease: 'power2.out' },
    )
  }, [])

  // Per-scene choreographed transition: exit previous → enter current
  useEffect(() => {
    const prev = prevSceneRef.current
    prevSceneRef.current = scene
    if (prev === scene) return

    const stage = stageRef.current
    if (!stage) return

    const { gsap } = getGsap()
    const q = gsap.utils.selector(stage)

    // Snap all garment slots to their correct CSS state immediately
    garments.forEach((g, i) => {
      const el = q(`[data-garment="${g.id}"]`)
      if (el.length) {
        const shouldShow = (scene >= 1 && scene <= 9) && (scene - 1) === i
        gsap.set(el, { opacity: shouldShow ? 1 : 0, yPercent: 0 })
      }
    })

    if (prev < 0) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Kill any in-progress transition tweens
    activeTweensRef.current.forEach(t => t.kill())
    activeTweensRef.current = []

    const goingForward = scene > prev

    if (reduced) return

    // Animate current garment entrance with slight delay for bg sync
    if (scene >= 1 && scene <= 9) {
      const id = garments[scene - 1].id
      const el = q(`[data-garment="${id}"]`)
      if (el.length) {
        gsap.set(el, { opacity: 0, yPercent: goingForward ? 8 : -8 })
        const tw = gsap.to(el, {
          opacity: 1,
          yPercent: 0,
          duration: 0.7,
          delay: 0.12,
          ease: 'power2.out',
        })
        activeTweensRef.current.push(tw)
      }
    }

    // Boards entrance
    if (scene === 10) {
      const boards = q('[data-board]')
      gsap.set(boards, { opacity: 0, yPercent: 12 })
      const tw = gsap.to(boards, {
        opacity: 1,
        yPercent: 0,
        duration: 0.7,
        delay: 0.1,
        stagger: 0.06,
        ease: 'power3.out',
      })
      activeTweensRef.current.push(tw)
    }
  }, [scene])

  const garmentIdx = scene >= 1 && scene <= 9 ? scene - 1 : -1
  const activeGarment = garmentIdx >= 0 ? garments[garmentIdx] : null
  const isIntro = scene === 0
  const isBoards = scene >= 10
  const isGarment = !isIntro && !isBoards

  // Sky variant: light garments use sky-a as main, dark use sky-b
  const lightTheme = !activeGarment || isIntro || isLight(activeGarment.theme.bg)

  // Background color for the stage (animates via CSS transition)
  // Intro uses warm cream base for Proposal A luminous sky composition
  const stageBg = isIntro
    ? '#d6cdc2'
    : isBoards
    ? '#1a1210'
    : (activeGarment?.theme.bg ?? '#1a1210')

  // Accent glow color (semi-transparent version of theme.accent)
  const accentGlow = activeGarment
    ? activeGarment.theme.accent + '55'
    : 'rgba(255,207,122,0.22)'

  const stageStyle: CSSProperties = {
    backgroundColor: stageBg,
    '--fg': activeGarment?.theme.fg ?? 'var(--bone)',
    '--accent': activeGarment?.theme.accent ?? '#c4a35a',
    '--accent-glow': accentGlow,
  } as CSSProperties

  const scrollToTop = useCallback(() => {
    outerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      id="top"
      style={{ '--total-svh': TOTAL_SVH } as CSSProperties}
    >
      {/* ── Sticky stage (shown only after JS activates) ── */}
      <section
        ref={stageRef}
        className={styles.stage}
        style={mounted ? stageStyle : undefined}
        data-scene={mounted ? scene : undefined}
        data-intro={mounted ? isIntro : undefined}
        data-boards={mounted ? isBoards : undefined}
        data-live={liveAnim}
        aria-label="REVERENZA — Presentación de la colección"
      >
        {/* ── Background layers ── */}
        <div className={styles.bgLayer} aria-hidden="true">
          {/* Sky A — warm/light atmosphere (garment scenes only) */}
          <div
            className={styles.skyA}
            style={{ opacity: isIntro ? 0 : lightTheme ? 0.18 : 0.05 }}
          >
            <Image
              src={`${E}/sky-a.webp`}
              alt=""
              fill
              sizes="100vw"
              priority
              draggable={false}
              className={styles.skyImg}
            />
            <Image
              src={`${E}/sky-a-fill.webp`}
              alt=""
              fill
              sizes="100vw"
              priority
              draggable={false}
              className={styles.skyImg}
            />
          </div>

          {/* Sky B — darker atmosphere (dark garments) */}
          <div
            className={styles.skyB}
            style={{ opacity: !lightTheme && !isIntro ? 0.22 : 0 }}
          >
            <Image
              src={`${E}/sky-b.webp`}
              alt=""
              fill
              sizes="100vw"
              draggable={false}
              className={styles.skyImg}
            />
          </div>

          {/* ── Atmospheric cloud system (intro only) ── */}
          <div
            className={styles.cloud1}
            data-anim="cloud-far"
            style={{ opacity: isIntro ? 0.32 : 0 }}
          >
            <Image
              src={`${E}/cloud-1.webp`}
              alt=""
              fill
              sizes="100vw"
              priority
              draggable={false}
              className={styles.cloudImg}
            />
          </div>

          <div
            className={styles.cloud2}
            data-anim="cloud-mid"
            style={{ opacity: isIntro ? 0.24 : 0 }}
          >
            <Image
              src={`${E}/cloud-2.webp`}
              alt=""
              fill
              sizes="100vw"
              priority
              draggable={false}
              className={styles.cloudImg}
            />
          </div>

          {/* Subtle warm accent glow — clouds already bring warmth */}
          <div
            className={styles.warmGlow}
            data-anim="glow"
            style={{ opacity: isIntro ? 0.35 : 0 }}
          />

          {/* Orb — Blake vision (ambient in garment scenes, hidden in intro) */}
          <div
            className={styles.orb}
            data-anim="orb"
            style={{ opacity: isIntro ? 0 : 0.06 }}
          >
            <Image
              src={`${E}/orb.webp`}
              alt=""
              width={900}
              height={1177}
              priority
              draggable={false}
              className={styles.orbImg}
            />
          </div>

          <div
            className={styles.cloud3}
            data-anim="cloud-near"
            style={{ opacity: isIntro ? 0.28 : 0 }}
          >
            <Image
              src={`${E}/cloud-3.webp`}
              alt=""
              fill
              sizes="100vw"
              priority
              draggable={false}
              className={styles.cloudImg}
            />
          </div>

          {/* Foreground atmosphere (garment scenes only) */}
          <div
            className={styles.fgA}
            style={{ opacity: 0 }}
          >
            <Image
              src={`${E}/fg-a.webp`}
              alt=""
              fill
              sizes="100vw"
              draggable={false}
              className={styles.skyImg}
            />
          </div>

          {/* Per-garment accent glow */}
          <div className={styles.accentGlow} style={{ opacity: isGarment ? 1 : 0 }} />

          {/* Vignette + shade */}
          <div className={styles.shade} />
          <div className={styles.scrim} />
        </div>

        {/* ── Intro layer ── */}
        <div
          className={styles.introWrap}
          data-anim="intro-layer"
          style={{ opacity: isIntro ? 1 : 0, pointerEvents: isIntro ? 'auto' : 'none' }}
          aria-hidden={!isIntro}
        >
          <h1 className={styles.mainTitle} data-anim="title">
            REVERENZA
          </h1>
          <p className={styles.brandLine} data-anim="brand">
            MNFSTO — ART DEPT
          </p>
          <p className={styles.scrollHint} data-anim="hint" aria-hidden="true">
            Desplázate para descubrir
          </p>
        </div>

        {/* ── Garment stage ── */}
        <div
          className={styles.garmentArea}
          data-visible={isGarment}
          aria-live="polite"
          aria-atomic="true"
        >
          {garments.map((g, i) => {
            const active = garmentIdx === i
            return (
              <div
                key={g.id}
                className={styles.garmentSlot}
                data-garment={g.id}
                data-active={active}
                data-layout={g.presentation.layout}
                data-fit={g.fit.toLowerCase()}
                aria-hidden={!active}
              >
                {g.imagesPending && !IS_PRESENTATION ? (
                  <div className={styles.garmentPending}>
                    <span className={styles.pendingLabel}>{g.name}</span>
                    <span className={styles.pendingNote}>Próximamente</span>
                  </div>
                ) : !g.imagesPending ? (
                  <div
                    className={styles.garmentImgWrap}
                    style={{ '--ar': g.views.front.width / g.views.front.height } as CSSProperties}
                  >
                    <Image
                      className={styles.garmentImg}
                      src={g.views.front.src}
                      width={g.views.front.width}
                      height={g.views.front.height}
                      alt={`${g.name} — ${g.type} (mockup provisional)`}
                      priority={i === 0}
                      draggable={false}
                    />
                  </div>
                ) : null}
                {STAMP_ART[g.id] && (
                  <div className={styles.stampDetail} data-stamp={g.id}>
                    <Image
                      src={STAMP_ART[g.id].src}
                      width={STAMP_ART[g.id].w}
                      height={STAMP_ART[g.id].h}
                      alt={`Detalle de estampa — ${g.name}`}
                      draggable={false}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* ── Active garment info — outside opacity transition to avoid crossfade overlap ── */}
        {isGarment && activeGarment && (
          <div className={styles.garmentInfo} data-layout={activeGarment.presentation.layout} aria-live="polite" aria-atomic="true">
            <span className={styles.garmentNum}>
              {String(garmentIdx + 1).padStart(2, '0')}
            </span>
            <span className={styles.garmentTotal}>/ {String(OFFICIAL_TOTAL).padStart(2, '0')}</span>
            <span className={styles.garmentName}>{activeGarment.name}</span>
            <span className={styles.garmentType}>{activeGarment.type}</span>
          </div>
        )}

        {/* ── Boards closure ── */}
        <div
          className={styles.boardsArea}
          data-active={isBoards}
          aria-hidden={!isBoards}
          aria-label="Complementos MNFSTO ART DEPT"
        >
          <p className={styles.boardsKicker}>Complementos · MNFSTO ART DEPT</p>
          <p className={styles.boardsLine}>Cuatro tablas.<br /><em>Ocho prendas.</em></p>
          <div className={styles.boardsGrid}>
            {BOARDS.map((b, i) => (
              <div key={b.id} className={styles.boardItem} data-board={i}>
                <Image
                  src={b.src}
                  width={b.w}
                  height={b.h}
                  alt={`Tabla ${b.name} — complemento de REVERENZA`}
                  draggable={false}
                  className={styles.boardImg}
                />
              </div>
            ))}
          </div>
          {cta && (
            <a href={cta.href} className={styles.cta}>
              {cta.label}
            </a>
          )}
        </div>

        {/* ── Progress indicator ── */}
        <div className={styles.progress} aria-hidden="true" data-visible={!isIntro}>
          {garments.map((g, i) => (
            <div
              key={g.id}
              className={styles.progressDot}
              data-active={garmentIdx === i}
            />
          ))}
          <div
            className={`${styles.progressDot} ${styles.progressDotBoards}`}
            data-active={isBoards}
          />
        </div>

        {/* ── Back button ── */}
        <button
          className={styles.backBtn}
          data-visible={scene > 0}
          onClick={scrollToTop}
          aria-label="Volver al inicio de la presentación"
        >
          <span aria-hidden="true">↑</span>
          <span className={styles.backLabel}>Volver</span>
        </button>
      </section>

      {/* ── Static fallback (no JS) ── */}
      <div className={styles.fallback}>
        <article className={styles.fallbackSec}>
          <Image src={`${E}/sky-a.webp`} alt="" fill sizes="100vw" className={styles.skyImg} />
          <div className={styles.fallbackOrb}>
            <Image src={`${E}/orb.webp`} alt="" width={900} height={1177} className={styles.orbImg} />
          </div>
          <h1 className={styles.fallbackTitle}>REVERENZA</h1>
          <p className={styles.fallbackBrand}>MNFSTO — ART DEPT</p>
        </article>
        {garments.filter(g => !g.imagesPending).slice(0, 4).map((g) => (
          <article key={g.id} className={styles.fallbackSec} style={{ backgroundColor: g.theme.bg }}>
            <div className={styles.fallbackGarment}>
              <Image
                src={g.views.front.src}
                width={g.views.front.width}
                height={g.views.front.height}
                alt={`${g.name} — ${g.type}`}
                className={styles.fallbackImg}
              />
            </div>
            <p className={styles.fallbackCap} style={{ color: g.theme.fg }}>
              <b>{g.name}</b>
            </p>
          </article>
        ))}
        {cta && (
          <div className={styles.fallbackCta}>
            <a href={cta.href} className={styles.ctaStatic}>{cta.label}</a>
          </div>
        )}
      </div>
    </div>
  )
}
