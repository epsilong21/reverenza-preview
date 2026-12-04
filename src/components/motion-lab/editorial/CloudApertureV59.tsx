'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import styles from './CloudApertureV59.module.css'

/* ── Cloud definitions ───────────────────────────────────────────── */
interface CloudDef {
  src: string
  plane: 'far' | 'mid' | 'near'
}

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const CL = `${BP}/cloud-lab`
const E  = `${BP}/editions-study`

const CLOUDS: CloudDef[] = [
  { src: `${CL}/far1-organic.webp`,  plane: 'far'  },
  { src: `${CL}/far2-organic.webp`,  plane: 'far'  },
  { src: `${CL}/mid1-organic.webp`,  plane: 'mid'  },
  { src: `${CL}/mid2-organic.webp`,  plane: 'mid'  },
  { src: `${CL}/near1-organic.webp`, plane: 'near' },
  { src: `${CL}/near2-organic.webp`, plane: 'near' },
]

/**
 * Scroll range = OUTER_SVH − 100svh.
 * With margin-top: -100svh on EditorialCinema wrapper:
 *   stage leaves viewport at X = OUTER_SVH − 100 = 100svh
 *   EditorialCinema enters at X = OUTER_SVH − 100 = 100svh → no gap.
 */
const OUTER_SVH = 200

export interface CloudApertureV59Props {
  collectionAnchor?: string
}

/**
 * CloudApertureV57 — composición de cielo casi estático.
 *
 * Cambios respecto a V56:
 * - Sin animación GSAP en las nubes. Las nubes se posicionan por CSS (data-index).
 * - Deriva ambiental CSS (@keyframes cloudDrift1-6): máx 14 px, 22-32 s, offsets distintos.
 * - GSAP solo para: calentamiento del fondo (#3d2a14 → #d8c9a4) + revelación del título.
 * - OUTER_SVH = 200 (scrub range = 100svh). Con margin-top: -100svh en Landing, transición sin corte.
 * - stage z-index: 2 (por encima de EditorialCinema z-index: 1 durante el overlap).
 */
export function CloudApertureV59({ collectionAnchor = '#coleccion-fichas' }: CloudApertureV59Props) {
  const outerRef      = useRef<HTMLDivElement>(null)
  const stageRef      = useRef<HTMLDivElement>(null)
  const skyRef        = useRef<HTMLDivElement>(null)
  const bottomFadeRef = useRef<HTMLDivElement>(null)
  const kickerRef     = useRef<HTMLParagraphElement>(null)
  const titleRef      = useRef<HTMLHeadingElement>(null)
  const sublineRef    = useRef<HTMLParagraphElement>(null)
  const ctaRef        = useRef<HTMLAnchorElement>(null)
  const stRef         = useRef<{ kill: () => void } | null>(null)

  useEffect(() => {
    const outer = outerRef.current
    const stage = stageRef.current
    const sky   = skyRef.current
    if (!outer || !stage || !sky) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { gsap, ScrollTrigger } = getGsap()

    if (reduced) {
      gsap.set(stage, { backgroundColor: '#d8c9a4' })
      gsap.set(sky,   { opacity: 0.22 })
      gsap.set(bottomFadeRef.current, { opacity: 1 })
      gsap.set([kickerRef.current, titleRef.current, sublineRef.current, ctaRef.current], { opacity: 1, yPercent: 0 })
      return
    }

    // V59: fondo cálido desde el primer fotograma — sin apertura oscura.
    // Las nubes se integran sobre #d8c9a4 desde el inicio; sin óvalos visibles.
    gsap.set(stage, { backgroundColor: '#d8c9a4' })
    gsap.set(sky,   { opacity: 0.20 }) // textura pictórica visible desde frame 0
    gsap.set(kickerRef.current,  { opacity: 0, yPercent: 5 })
    gsap.set(titleRef.current,   { opacity: 0, yPercent: 6 })
    gsap.set(sublineRef.current, { opacity: 0, yPercent: 5 })
    gsap.set(ctaRef.current,     { opacity: 0, yPercent: 4 })

    // Sin animación GSAP en nubes — las nubes usan posición CSS fija + keyframe drift
    const tl = gsap.timeline({ paused: true })

    // Sin animación de fondo: el stage permanece en #d8c9a4 (cálido desde el inicio).

    // Textura de cielo: sube durante el reveal del título, se asienta
    tl.to(sky, { opacity: 0.26, duration: 0.4, ease: 'none'      }, 0)
    tl.to(sky, { opacity: 0.18, duration: 0.6, ease: 'power1.in' }, 0.4)

    // Bottom fade: aparece antes del final para ocultar el borde inferior del stage
    tl.to(bottomFadeRef.current, { opacity: 1, duration: 0.35, ease: 'power1.in' }, 0.65)

    // Título: aparece en la segunda mitad del scroll
    tl.to(kickerRef.current,  { opacity: 0.9, yPercent: 0, duration: 0.35, ease: 'power2.out' }, 0.42)
    tl.to(titleRef.current,   { opacity: 1,   yPercent: 0, duration: 0.42, ease: 'power3.out' }, 0.52)
    tl.to(sublineRef.current, { opacity: 0.8, yPercent: 0, duration: 0.35, ease: 'power2.out' }, 0.65)
    tl.to(ctaRef.current,     { opacity: 0.6, yPercent: 0, duration: 0.35, ease: 'power2.out' }, 0.78)

    tl.set({}, {}, 1)

    stRef.current = ScrollTrigger.create({
      trigger:   outer,
      start:     'top top',
      end:       'bottom bottom',
      scrub:     0.8,
      animation: tl,
    }) as { kill: () => void }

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

        {/* Nubes: posición y animación gestionadas por CSS (data-index + keyframes) */}
        {CLOUDS.map((def, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={def.src}
            src={def.src}
            alt=""
            role="presentation"
            className={styles.cloud}
            data-plane={def.plane}
            data-index={i}
          />
        ))}

        {/* Bottom fade: oculta el borde inferior del stage durante la transición a EditorialCinema */}
        <div ref={bottomFadeRef} className={styles.bottomFade} aria-hidden="true" />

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
