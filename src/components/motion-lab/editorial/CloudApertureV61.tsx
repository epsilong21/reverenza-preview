'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import styles from './CloudApertureV61.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const A  = `${BP}/reverenza-art`

const OUTER_SVH = 240

export interface CloudApertureV61Props {
  collectionAnchor?: string
}

export function CloudApertureV61({ collectionAnchor = '#coleccion-fichas' }: CloudApertureV61Props) {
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
    gsap.set(bottomFadeRef.current, { y: '5%' })

    const tl = gsap.timeline({ paused: true })

    // Zoom cinematográfico + descenso hacia nubes cálidas inferiores
    tl.to(fresco, { scale: 1.06, y: '6%', ease: 'none', duration: 1 }, 0)

    // Bruma ascendente: opacidad + y crean la sensación de niebla subiendo
    tl.to(bottomFadeRef.current, { opacity: 1, y: '0%', duration: 0.50, ease: 'power1.in' }, 0.38)

    // Título: aparece en la segunda mitad del scroll de apertura
    tl.to(kickerRef.current,  { opacity: 0.9, yPercent: 0, duration: 0.35, ease: 'power2.out' }, 0.40)
    tl.to(titleRef.current,   { opacity: 1,   yPercent: 0, duration: 0.42, ease: 'power3.out' }, 0.50)
    tl.to(sublineRef.current, { opacity: 0.8, yPercent: 0, duration: 0.35, ease: 'power2.out' }, 0.63)
    tl.to(ctaRef.current,     { opacity: 0.6, yPercent: 0, duration: 0.35, ease: 'power2.out' }, 0.75)

    // Fresco se desvanece en bruma — mantiene textura pictórica sutil
    tl.to(fresco, { opacity: 0.3, duration: 0.28, ease: 'power2.in' }, 0.72)

    // Desvanecimiento del título al final (cámara se sumerge en el velo)
    tl.to([kickerRef.current, titleRef.current, sublineRef.current, ctaRef.current],
      { opacity: 0, yPercent: -3, duration: 0.20, ease: 'power2.in' }, 0.80)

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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={frescoRef}
          src={`${A}/apertura-1920.webp`}
          srcSet={`${A}/apertura-1280.webp 1280w, ${A}/apertura-1920.webp 1920w, ${A}/apertura-4k.webp 3840w`}
          sizes="100vw"
          alt=""
          role="presentation"
          className={styles.fresco}
          draggable={false}
          fetchPriority="high"
        />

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
