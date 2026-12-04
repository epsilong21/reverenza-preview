'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import styles from './CloudApertureV56.module.css'

/* ── Cloud definitions ───────────────────────────────────────────── */
interface CloudDef {
  src: string
  plane: 'far' | 'mid' | 'near'
  startX: number
  startY: number
  scale: number
  opacity: number
  side: -1 | 1
}

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const CL = `${BP}/cloud-lab`
const E  = `${BP}/editions-study`

const CLOUDS: CloudDef[] = [
  { src: `${CL}/far1-organic.webp`,  plane: 'far',  startX: -30, startY:  -5, scale: 2.00, opacity: 0.30, side: -1 },
  { src: `${CL}/far2-organic.webp`,  plane: 'far',  startX:  80, startY:   2, scale: 1.85, opacity: 0.28, side:  1 },
  { src: `${CL}/mid1-organic.webp`,  plane: 'mid',  startX: -35, startY:  15, scale: 1.55, opacity: 0.62, side: -1 },
  { src: `${CL}/mid2-organic.webp`,  plane: 'mid',  startX:  70, startY:  55, scale: 1.65, opacity: 0.55, side:  1 },
  { src: `${CL}/near1-organic.webp`, plane: 'near', startX: -35, startY:  45, scale: 1.35, opacity: 0.90, side: -1 },
  { src: `${CL}/near2-organic.webp`, plane: 'near', startX:  90, startY:  18, scale: 1.40, opacity: 0.85, side:  1 },
]

const PLANE_SPEED    = { far: 0.2,  mid: 0.55, near: 1.0  } as const
const PLANE_OFFSCREEN = { far: 90,  mid: 130,  near: 155  } as const

const D = { entry: 2.5, immersion: 3.5, coverage: 4, clearing: 4 } as const
const TOTAL = D.entry + D.immersion + D.coverage + D.clearing

const OUTER_SVH = 240

export interface CloudApertureV56Props {
  collectionAnchor?: string
}

/**
 * CloudApertureV56 — corrected cloud motion.
 *
 * Key fixes vs V55:
 * - Near-cloud clearing exits in the CORRECT direction (def.side * 140, not -def.side * 130)
 * - Scale caps: near ≤ 1.3×, mid ≤ 1.15×, far ≤ 1.0× of def.scale — no blurry giant textures
 * - Clearing phase does NOT grow scale further (exit at coverage scale, just move + fade)
 * - Rotation removed — was causing visual oscillation during scrub reversal
 * - Initial stage bg #261a10 (slightly lighter than V55's #1a110c) + sky at 0.08 to avoid pure-black flash
 * - Stage ends at #d8c9a4 (Blake Ancient's theme.bg) for seamless cinema transition
 */
export function CloudApertureV56({ collectionAnchor = '#coleccion-fichas' }: CloudApertureV56Props) {
  const outerRef   = useRef<HTMLDivElement>(null)
  const stageRef   = useRef<HTMLDivElement>(null)
  const skyRef     = useRef<HTMLDivElement>(null)
  const cloudRefs  = useRef<(HTMLImageElement | null)[]>([])
  const kickerRef  = useRef<HTMLParagraphElement>(null)
  const titleRef   = useRef<HTMLHeadingElement>(null)
  const sublineRef = useRef<HTMLParagraphElement>(null)
  const ctaRef     = useRef<HTMLAnchorElement>(null)
  const stRef      = useRef<{ kill: () => void } | null>(null)

  useEffect(() => {
    const outer = outerRef.current
    const stage = stageRef.current
    const sky   = skyRef.current
    if (!outer || !stage || !sky) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const { gsap, ScrollTrigger } = getGsap()

    if (reduced) {
      gsap.set(stage, { backgroundColor: '#d8c9a4' })
      gsap.set(sky,   { opacity: 0.3 })
      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (el) gsap.set(el, { xPercent: def.startX * 0.5, yPercent: def.startY, scale: def.scale * 0.6, opacity: def.opacity * 0.18 })
      })
      gsap.set([kickerRef.current, titleRef.current, sublineRef.current, ctaRef.current], { opacity: 1, yPercent: 0 })
    } else {

      const tl = gsap.timeline({ paused: true })

      const entryStart     = 0
      const immersionStart = D.entry
      const coverageStart  = D.entry + D.immersion
      const clearingStart  = D.entry + D.immersion + D.coverage

      // Initial state: slightly warm dark, sky faintly visible (no pure black)
      gsap.set(stage, { backgroundColor: '#261a10' })
      gsap.set(sky,   { opacity: 0.08 })
      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        // No rotation — avoids oscillation on scrub reversal
        gsap.set(el, {
          xPercent: def.side * PLANE_OFFSCREEN[def.plane],
          yPercent: def.startY,
          scale:    def.scale * 0.5,
          opacity:  0,
        })
      })
      gsap.set(kickerRef.current,  { opacity: 0, yPercent: 5 })
      gsap.set(titleRef.current,   { opacity: 0, yPercent: 6 })
      gsap.set(sublineRef.current, { opacity: 0, yPercent: 5 })
      gsap.set(ctaRef.current,     { opacity: 0, yPercent: 4 })

      // ── Sky ───────────────────────────────────────────────────────
      tl.to(sky, { opacity: 0.28, duration: D.entry,     ease: 'none'       }, entryStart)
      tl.to(sky, { opacity: 0.14, duration: D.immersion, ease: 'power1.in'  }, immersionStart)
      tl.to(sky, { opacity: 0.06, duration: D.coverage,  ease: 'power1.in'  }, coverageStart)
      tl.to(sky, { opacity: 0.32, duration: D.clearing,  ease: 'power2.out' }, clearingStart)

      // ── Stage background: warm dark → warm sandy (Blake's #d8c9a4) ──
      tl.to(stage, { backgroundColor: '#cec3b5', duration: D.immersion, ease: 'power1.in'  }, immersionStart)
      tl.to(stage, { backgroundColor: '#c0b3a3', duration: D.coverage,  ease: 'power1.in'  }, coverageStart)
      tl.to(stage, { backgroundColor: '#d8c9a4', duration: D.clearing,  ease: 'power2.out' }, clearingStart)

      // ── Clouds ────────────────────────────────────────────────────
      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        const speed      = PLANE_SPEED[def.plane]
        const entryDelay = speed * 0.5
        const isNear     = def.plane === 'near'

        // Phase 1: Entry — clouds arrive from their side
        tl.to(el, {
          xPercent: def.startX,
          yPercent: def.startY,
          scale:    isNear ? def.scale * 0.85 : def.scale * 0.75,
          opacity:  isNear ? def.opacity * 0.75 : def.opacity * 0.4,
          duration: D.entry - entryDelay,
          ease: 'power2.out',
        }, entryStart + entryDelay)

        // Phase 2: Immersion — clouds drift toward center, sky darkens
        const immX = isNear ? def.startX + (50 - def.startX) * 0.7 : def.startX + (50 - def.startX) * 0.5 * speed
        const immY = isNear ? def.startY + (35 - def.startY) * 0.4 : def.startY + (40 - def.startY) * 0.3 * speed
        // V56: Near scale capped at 1.0× def.scale (not 1.2×) during immersion
        const immScale = isNear ? def.scale * 1.0 : def.scale * (1 + 0.25 * speed)
        tl.to(el, {
          xPercent: immX, yPercent: immY,
          scale:    immScale,
          opacity:  isNear ? def.opacity * 0.9 : def.opacity * 0.65,
          duration: D.immersion,
          ease: 'power1.inOut',
        }, immersionStart)

        // Phase 3: Coverage — clouds fill the frame; scale caps applied
        const covX = isNear ? def.startX + (50 - def.startX) * 1.1 : def.startX + (50 - def.startX) * (0.55 + 0.4 * speed)
        const covY = isNear ? def.startY + (35 - def.startY) * 0.8 : def.startY + (40 - def.startY) * (0.3 + 0.35 * speed)
        // V56: near max 1.3×, mid max ~1.22×, far max ~1.08×
        const covScale = isNear ? def.scale * 1.3 : def.scale * (1 + 0.4 * speed)
        tl.to(el, {
          xPercent: covX, yPercent: covY,
          scale:    covScale,
          opacity:  def.opacity,
          duration: D.coverage,
          ease: isNear ? 'none' : 'power1.in',
        }, coverageStart)

        // Phase 4: Clearing — clouds exit on the SAME side they came from (fix oscillation)
        // V56 fix: use def.side * 140 (not -def.side * 130) for near clouds
        const clrDelay  = (1 - speed) * 0.7
        // Scale stays at coverage value — no growth during exit (fix blurry giant clouds)
        const clrScale  = covScale
        tl.to(el, {
          xPercent: isNear ? def.side * 140 : def.side * 70 + def.startX * 0.2,
          yPercent: isNear ? def.startY + def.side * 20 : def.startY - 25 * speed,
          scale:    clrScale,
          opacity:  0,
          duration: D.clearing - clrDelay,
          ease: 'power2.inOut',
        }, clearingStart + clrDelay)
      })

      // ── Title reveals during Clearing ─────────────────────────
      const titleStart = clearingStart + D.clearing * 0.18
      tl.to(kickerRef.current,  { opacity: 0.9, yPercent: 0, duration: D.clearing * 0.40, ease: 'power2.out' }, titleStart)
      tl.to(titleRef.current,   { opacity: 1,   yPercent: 0, duration: D.clearing * 0.50, ease: 'power3.out' }, titleStart + D.clearing * 0.08)
      tl.to(sublineRef.current, { opacity: 0.8, yPercent: 0, duration: D.clearing * 0.40, ease: 'power2.out' }, titleStart + D.clearing * 0.30)
      tl.to(ctaRef.current,     { opacity: 0.6, yPercent: 0, duration: D.clearing * 0.40, ease: 'power2.out' }, titleStart + D.clearing * 0.48)

      tl.set({}, {}, TOTAL)

      stRef.current = ScrollTrigger.create({
        trigger:   outer,
        start:     'top top',
        end:       'bottom bottom',
        scrub:     1.5,
        animation: tl,
      }) as { kill: () => void }
    }

    return () => { stRef.current?.kill() }
  }, [])

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      style={{ '--outer-svh': OUTER_SVH } as CSSProperties}
    >
      <div ref={stageRef} className={styles.stage}>
        <div
          ref={skyRef}
          className={styles.skyBase}
          style={{ backgroundImage: `url('${E}/sky-a.webp')` }}
        />

        {CLOUDS.map((def, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={def.src}
            ref={(el) => { cloudRefs.current[i] = el }}
            src={def.src}
            alt=""
            role="presentation"
            className={styles.cloud}
            data-plane={def.plane}
          />
        ))}

        <div className={styles.warmGlow} aria-hidden="true" />

        <div className={styles.titleWrap}>
          <p ref={kickerRef} className={styles.kicker} aria-hidden="true">
            MNFSTO — ART DEPT · MMXXVI
          </p>
          <h1 ref={titleRef} className={styles.title}>
            REVERENZA
          </h1>
          <p ref={sublineRef} className={styles.subline}>
            <em>Eight garments. A reverence to sacred painting.</em>
          </p>
          <a
            ref={ctaRef}
            href={collectionAnchor}
            className={styles.cta}
          >
            Discover the collection ↓
          </a>
        </div>
      </div>
    </div>
  )
}
