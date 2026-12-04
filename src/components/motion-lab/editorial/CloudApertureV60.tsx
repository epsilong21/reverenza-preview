'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import styles from './CloudApertureV60.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const E  = `${BP}/editions-study`

/**
 * CloudApertureV60 — composición fresco única.
 *
 * Reemplaza las seis nubes recortadas por una sola imagen pictórica continua
 * (sky-a.webp, Tiepolo ceiling fresco). Sin bordes geométricos, sin óvalos.
 *
 * GSAP: zoom sutil 1.0→1.025 durante el scroll (cámara que se acerca).
 * El primer fotograma muestra un cielo renacentista completo y terminado.
 *
 * Mantiene: OUTER_SVH=200, margin-top:-100svh en Landing, z-index:2.
 */
const OUTER_SVH = 200

export interface CloudApertureV60Props {
  collectionAnchor?: string
}

export function CloudApertureV60({ collectionAnchor = '#coleccion-fichas' }: CloudApertureV60Props) {
  const outerRef      = useRef<HTMLDivElement>(null)
  const frescoRef     = useRef<HTMLImageElement>(null)
  const bottomFadeRef = useRef<HTMLDivElement>(null)
  const kickerRef     = useRef<HTMLParagraphElement>(null)
  const titleRef      = useRef<HTMLHeadingElement>(null)
  const sublineRef    = useRef<HTMLParagraphElement>(null)
  const ctaRef        = useRef<HTMLAnchorElement>(null)
  const stRef         = useRef<{ kill: () => void } | null>(null)

  useEffect(() => {
    const outer  = outerRef.current
    const fresco = frescoRef.current
    if (!outer || !fresco) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { gsap, ScrollTrigger } = getGsap()

    if (reduced) {
      gsap.set(bottomFadeRef.current, { opacity: 1 })
      gsap.set([kickerRef.current, titleRef.current, sublineRef.current, ctaRef.current],
        { opacity: 1, yPercent: 0 })
      return
    }

    gsap.set(kickerRef.current,  { opacity: 0, yPercent: 5 })
    gsap.set(titleRef.current,   { opacity: 0, yPercent: 6 })
    gsap.set(sublineRef.current, { opacity: 0, yPercent: 5 })
    gsap.set(ctaRef.current,     { opacity: 0, yPercent: 4 })

    const tl = gsap.timeline({ paused: true })

    // Zoom extremadamente sutil: 1.0 → 1.025 (cámara que se aproxima)
    tl.to(fresco, { scale: 1.025, ease: 'none', duration: 1 }, 0)

    // Bottom fade: oculta el borde inferior antes de la transición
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
      <div className={styles.stage}>
        {/* Composición fresco única — sky-a.webp, Tiepolo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={frescoRef}
          src={`${E}/sky-a.webp`}
          alt=""
          role="presentation"
          className={styles.fresco}
          draggable={false}
        />

        {/* Velo cálido radial — mejora legibilidad del título sin bordes visibles */}
        <div className={styles.titleVeil} aria-hidden="true" />

        {/* Bottom fade — transición suave al EditorialCinema */}
        <div ref={bottomFadeRef} className={styles.bottomFade} aria-hidden="true" />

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
