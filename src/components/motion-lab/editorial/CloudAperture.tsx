'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import styles from './CloudAperture.module.css'

/* ── Cloud definitions (ensemble V3.7) ───────────────────────── */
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

/** Phase durations (map 1:1 to scroll progress via scrub). Total = 14 units. */
const D = { entry: 2.5, immersion: 3.5, coverage: 4, clearing: 4 } as const
const TOTAL = D.entry + D.immersion + D.coverage + D.clearing

/** Outer container scroll travel (svh). Actual scroll range = OUTER_SVH − 100. */
const OUTER_SVH = 240

export interface CloudApertureProps {
  collectionAnchor?: string
}

/**
 * Scroll-driven cinematic cloud aperture — the threshold to REVERENZA.
 *
 * A 240svh outer container holds a 100svh sticky stage. As the user scrolls
 * through the 140svh scroll range, 6 cloud images (far/mid/near depth planes)
 * traverse the frame in 4 phases: Entry → Immersion → Coverage → Clearing.
 * During Clearing, clouds exit and the REVERENZA title/subline reveal.
 * The end background (#d8c9a4) matches Blake Ancient's theme.bg exactly,
 * creating a seamless transition into the garment cinema.
 */
export function CloudAperture({ collectionAnchor = '#coleccion-fichas' }: CloudApertureProps) {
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

      /* ── Build the scroll-driven GSAP timeline ───────────── */
      const tl = gsap.timeline({ paused: true })

      const entryStart     = 0
      const immersionStart = D.entry
      const coverageStart  = D.entry + D.immersion
      const clearingStart  = D.entry + D.immersion + D.coverage

      // Initial state: dark, clouds offscreen, title hidden
      gsap.set(stage, { backgroundColor: '#1a110c' })
      gsap.set(sky,   { opacity: 0 })
      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        gsap.set(el, {
          xPercent: def.side * PLANE_OFFSCREEN[def.plane],
          yPercent: def.startY,
          scale:    def.scale * 0.5,
          opacity:  0,
          rotation: def.side * -4,
        })
      })
      gsap.set(kickerRef.current,  { opacity: 0, yPercent: 5 })
      gsap.set(titleRef.current,   { opacity: 0, yPercent: 6 })
      gsap.set(sublineRef.current, { opacity: 0, yPercent: 5 })
      gsap.set(ctaRef.current,     { opacity: 0, yPercent: 4 })

      // ── Sky base ─────────────────────────────────────────────
      tl.to(sky, { opacity: 0.28, duration: D.entry,     ease: 'none'       }, entryStart)
      tl.to(sky, { opacity: 0.14, duration: D.immersion, ease: 'power1.in'  }, immersionStart)
      tl.to(sky, { opacity: 0.06, duration: D.coverage,  ease: 'power1.in'  }, coverageStart)
      tl.to(sky, { opacity: 0.32, duration: D.clearing,  ease: 'power2.out' }, clearingStart)

      // ── Stage background: dark → warm sandy (Blake Ancient's #d8c9a4) ──
      tl.to(stage, { backgroundColor: '#cec3b5', duration: D.immersion, ease: 'power1.in'  }, immersionStart)
      tl.to(stage, { backgroundColor: '#c0b3a3', duration: D.coverage,  ease: 'power1.in'  }, coverageStart)
      tl.to(stage, { backgroundColor: '#d8c9a4', duration: D.clearing,  ease: 'power2.out' }, clearingStart)

      // ── Clouds (ensemble, 3 planes) ─────────────────────────
      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        const speed      = PLANE_SPEED[def.plane]
        const entryDelay = speed * 0.5
        const isNear     = def.plane === 'near'

        tl.to(el, {
          xPercent: def.startX,  yPercent: def.startY,
          scale:    isNear ? def.scale * 0.85 : def.scale * 0.75,
          opacity:  isNear ? def.opacity * 0.75 : def.opacity * 0.4,
          rotation: def.side * -2,
          duration: D.entry - entryDelay, ease: 'power2.out',
        }, entryStart + entryDelay)

        const immX = isNear ? def.startX + (50 - def.startX) * 0.7 : def.startX + (50 - def.startX) * 0.5 * speed
        const immY = isNear ? def.startY + (35 - def.startY) * 0.4 : def.startY + (40 - def.startY) * 0.3 * speed
        tl.to(el, {
          xPercent: immX, yPercent: immY,
          scale:    isNear ? def.scale * 1.2 : def.scale * (1 + 0.3 * speed),
          opacity:  isNear ? def.opacity * 0.9 : def.opacity * 0.65,
          rotation: def.side * -0.8,
          duration: D.immersion, ease: 'power1.inOut',
        }, immersionStart)

        const covX = isNear ? def.startX + (50 - def.startX) * 1.1 : def.startX + (50 - def.startX) * (0.55 + 0.4 * speed)
        const covY = isNear ? def.startY + (35 - def.startY) * 0.8 : def.startY + (40 - def.startY) * (0.3 + 0.35 * speed)
        tl.to(el, {
          xPercent: covX, yPercent: covY,
          scale:    isNear ? def.scale * 1.7 : def.scale * (1 + 0.55 * speed),
          opacity:  def.opacity, rotation: 0,
          duration: D.coverage, ease: isNear ? 'none' : 'power1.in',
        }, coverageStart)

        const clrDelay = (1 - speed) * 0.7
        tl.to(el, {
          xPercent: isNear ? -def.side * 130 : def.side * 70 + def.startX * 0.2,
          yPercent: isNear ? def.startY + def.side * 30 : def.startY - 30 * speed,
          scale:    isNear ? def.scale * 2.0 : def.scale * (1.3 + 0.3 * speed),
          opacity:  0, rotation: isNear ? -def.side * 2 : def.side * 3,
          duration: D.clearing - clrDelay, ease: 'power2.inOut',
        }, clearingStart + clrDelay)
      })

      // ── Title reveals during Clearing ─────────────────────────
      const titleStart = clearingStart + D.clearing * 0.18
      tl.to(kickerRef.current,  { opacity: 0.9, yPercent: 0, duration: D.clearing * 0.40, ease: 'power2.out' }, titleStart)
      tl.to(titleRef.current,   { opacity: 1,   yPercent: 0, duration: D.clearing * 0.50, ease: 'power3.out' }, titleStart + D.clearing * 0.08)
      tl.to(sublineRef.current, { opacity: 0.8, yPercent: 0, duration: D.clearing * 0.40, ease: 'power2.out' }, titleStart + D.clearing * 0.30)
      tl.to(ctaRef.current,     { opacity: 0.6, yPercent: 0, duration: D.clearing * 0.40, ease: 'power2.out' }, titleStart + D.clearing * 0.48)

      tl.set({}, {}, TOTAL)   // anchor end

      // ── Attach to scroll ──────────────────────────────────────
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
      {/* Sticky stage — clouds + sky + title live here */}
      <div ref={stageRef} className={styles.stage}>
        {/* Sky base texture (reuses editions-study asset — subtle atmospheric layer) */}
        <div
          ref={skyRef}
          className={styles.skyBase}
          style={{ backgroundImage: `url('${E}/sky-a.webp')` }}
        />

        {/* Ensemble clouds */}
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

        {/* Warm center glow — accentuates title reveal */}
        <div className={styles.warmGlow} aria-hidden="true" />

        {/* Title — reveals during Clearing phase */}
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
