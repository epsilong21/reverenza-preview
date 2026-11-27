'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import gsap from 'gsap'
import styles from './CloudMotionLab.module.css'

/* ── Cloud definitions per depth plane ────────────────────────── */

interface CloudDef {
  src: string
  plane: 'far' | 'mid' | 'near'
  startX: number
  startY: number
  scale: number
  opacity: number
  /** Entry side: -1 = left, 1 = right */
  side: -1 | 1
}

const CLOUDS: CloudDef[] = [
  // Far plane — slow, wide, distant haze (organic masks)
  { src: '/cloud-lab/far1-organic.webp', plane: 'far', startX: -20, startY: 5, scale: 1.5, opacity: 0.45, side: -1 },
  { src: '/cloud-lab/far2-organic.webp', plane: 'far', startX: 65, startY: 10, scale: 1.4, opacity: 0.42, side: 1 },
  // Mid plane — moderate speed, main atmospheric mass (organic masks)
  { src: '/cloud-lab/mid1-organic.webp', plane: 'mid', startX: -30, startY: 15, scale: 1.2, opacity: 0.6, side: -1 },
  { src: '/cloud-lab/mid2-organic.webp', plane: 'mid', startX: 60, startY: 50, scale: 1.35, opacity: 0.55, side: 1 },
  // Near plane — fast, close, enveloping (organic masks)
  { src: '/cloud-lab/near1-organic.webp', plane: 'near', startX: -20, startY: 45, scale: 1.15, opacity: 0.72, side: -1 },
  { src: '/cloud-lab/near2-organic.webp', plane: 'near', startX: 55, startY: 30, scale: 1.2, opacity: 0.65, side: 1 },
]

const PLANE_SPEED = { far: 0.3, mid: 0.65, near: 1.0 } as const
const PLANE_Z = { far: 1, mid: 2, near: 3 } as const

/** Phase durations — rebalanced: quicker entry, longer coverage, deliberate clearing */
const PHASE_DUR = { entry: 2.5, immersion: 3.5, coverage: 4, clearing: 4 } as const
const TOTAL_DUR = PHASE_DUR.entry + PHASE_DUR.immersion + PHASE_DUR.coverage + PHASE_DUR.clearing

type Phase = 'idle' | 'entry' | 'immersion' | 'coverage' | 'clearing' | 'done'

export function CloudMotionLab() {
  const stageRef = useRef<HTMLDivElement>(null)
  const skyRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const cloudRefs = useRef<(HTMLImageElement | null)[]>([])

  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [planeVisibility, setPlaneVisibility] = useState({ far: true, mid: true, near: true })
  const [showMasks, setShowMasks] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const reducedMotion =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false

  const setCloudRef = useCallback((i: number) => (el: HTMLImageElement | null) => {
    cloudRefs.current[i] = el
  }, [])

  /* ── Build GSAP timeline ────────────────────────────────────── */
  const buildTimeline = useCallback(() => {
    if (tlRef.current) {
      tlRef.current.kill()
      tlRef.current = null
    }

    const els = cloudRefs.current.filter(Boolean) as HTMLImageElement[]
    if (els.length === 0) return

    if (reducedMotion) {
      els.forEach((el) => {
        gsap.set(el, { opacity: 0.3, x: 0, y: 0 })
      })
      queueMicrotask(() => setPhase('done'))
      return
    }

    const tl = gsap.timeline({
      paused: true,
      onUpdate() {
        const p = tl.progress()
        setProgress(p)

        const t = p * TOTAL_DUR
        if (t < PHASE_DUR.entry) setPhase('entry')
        else if (t < PHASE_DUR.entry + PHASE_DUR.immersion) setPhase('immersion')
        else if (t < PHASE_DUR.entry + PHASE_DUR.immersion + PHASE_DUR.coverage) setPhase('coverage')
        else setPhase('clearing')
      },
      onComplete() {
        setPhase('done')
        setIsPlaying(false)
      },
    })

    // Set initial state: all clouds off-screen and invisible
    CLOUDS.forEach((def, i) => {
      const el = cloudRefs.current[i]
      if (!el) return
      gsap.set(el, {
        xPercent: def.side * 130,
        yPercent: def.startY,
        scale: def.scale * 0.6,
        opacity: 0,
        rotation: def.side * -3,
      })
    })

    const entryStart = 0
    const immersionStart = PHASE_DUR.entry
    const coverageStart = immersionStart + PHASE_DUR.immersion
    const clearingStart = coverageStart + PHASE_DUR.coverage

    // ── SKY BASE reaction: dim during coverage, brighten on clearing
    const sky = skyRef.current
    if (sky) {
      tl.to(sky, { opacity: 0.3, duration: PHASE_DUR.entry, ease: 'none' }, entryStart)
      tl.to(sky, { opacity: 0.18, duration: PHASE_DUR.immersion, ease: 'power1.in' }, immersionStart)
      tl.to(sky, { opacity: 0.1, duration: PHASE_DUR.coverage, ease: 'power1.in' }, coverageStart)
      tl.to(sky, { opacity: 0.35, duration: PHASE_DUR.clearing, ease: 'power2.out' }, clearingStart)
    }

    CLOUDS.forEach((def, i) => {
      const el = cloudRefs.current[i]
      if (!el) return
      const speed = PLANE_SPEED[def.plane]

      // Stagger: FAR enters first (delay 0), NEAR enters last
      // This creates the sensation of seeing distant clouds, then closer ones approaching
      const entryDelay = (1 - speed) * 0.3

      // ── PHASE 1: Entry — clouds drift in from edges, far first
      tl.to(
        el,
        {
          xPercent: def.startX,
          yPercent: def.startY,
          scale: def.scale * 0.85,
          opacity: def.opacity * 0.5,
          rotation: def.side * -1.5,
          duration: PHASE_DUR.entry,
          ease: 'power2.out',
        },
        entryStart + entryDelay,
      )

      // ── PHASE 2: Immersion — clouds continue inward, growing (approach effect)
      const immersionX = def.startX + (50 - def.startX) * 0.45 * speed
      const immersionY = def.startY + (45 - def.startY) * 0.25 * speed
      tl.to(
        el,
        {
          xPercent: immersionX,
          yPercent: immersionY,
          scale: def.scale * (1 + 0.2 * speed),
          opacity: def.opacity * 0.75,
          rotation: def.side * -0.5,
          duration: PHASE_DUR.immersion,
          ease: 'power1.inOut',
        },
        immersionStart,
      )

      // ── PHASE 3: Coverage — clouds converge to center, peak density
      const coverageX = def.startX + (50 - def.startX) * 0.75 * speed
      const coverageY = def.startY + (45 - def.startY) * 0.5 * speed
      tl.to(
        el,
        {
          xPercent: coverageX,
          yPercent: coverageY,
          scale: def.scale * (1 + 0.4 * speed),
          opacity: def.opacity,
          rotation: 0,
          duration: PHASE_DUR.coverage,
          ease: 'power1.in',
        },
        coverageStart,
      )

      // ── PHASE 4: Clearing — clouds part from center, sky opens
      // Near clouds clear first (reverse of entry), creating curtain-part effect
      const clearDelay = speed * 0.4
      tl.to(
        el,
        {
          xPercent: def.side * 60 + def.startX * 0.3,
          yPercent: def.startY - 20 * speed,
          scale: def.scale * 1.3,
          opacity: 0,
          rotation: def.side * 2,
          duration: PHASE_DUR.clearing - clearDelay,
          ease: 'power2.inOut',
        },
        clearingStart + clearDelay,
      )
    })

    // Anchor the timeline to exact total duration
    tl.set({}, {}, TOTAL_DUR)

    tlRef.current = tl
  }, [reducedMotion])

  useEffect(() => {
    buildTimeline()
    return () => {
      tlRef.current?.kill()
    }
  }, [buildTimeline])

  /* ── Playback controls ──────────────────────────────────────── */
  const play = useCallback(() => {
    if (!tlRef.current) return
    if (tlRef.current.progress() >= 1) {
      tlRef.current.progress(0)
    }
    tlRef.current.play()
    setIsPlaying(true)
    setPhase('entry')
  }, [])

  const pause = useCallback(() => {
    tlRef.current?.pause()
    setIsPlaying(false)
  }, [])

  const restart = useCallback(() => {
    if (!tlRef.current) return
    tlRef.current.progress(0).play()
    setIsPlaying(true)
    setPhase('entry')
  }, [])

  const seekTo = useCallback((value: number) => {
    if (!tlRef.current) return
    tlRef.current.pause()
    tlRef.current.progress(value)
    setIsPlaying(false)
  }, [])

  const togglePlane = useCallback((plane: 'far' | 'mid' | 'near') => {
    setPlaneVisibility((prev) => ({ ...prev, [plane]: !prev[plane] }))
  }, [])

  /* ── Phase markers for the progress bar ─────────────────────── */
  const phaseMarkers = [
    { label: 'Entry', start: 0, end: PHASE_DUR.entry / TOTAL_DUR },
    {
      label: 'Immersion',
      start: PHASE_DUR.entry / TOTAL_DUR,
      end: (PHASE_DUR.entry + PHASE_DUR.immersion) / TOTAL_DUR,
    },
    {
      label: 'Coverage',
      start: (PHASE_DUR.entry + PHASE_DUR.immersion) / TOTAL_DUR,
      end: (PHASE_DUR.entry + PHASE_DUR.immersion + PHASE_DUR.coverage) / TOTAL_DUR,
    },
    {
      label: 'Clearing',
      start: (PHASE_DUR.entry + PHASE_DUR.immersion + PHASE_DUR.coverage) / TOTAL_DUR,
      end: 1,
    },
  ]

  return (
    <div className={styles.root}>
      {/* ── Stage ─────────────────────────────────────────────── */}
      <div
        ref={stageRef}
        className={styles.stage}
        data-phase={phase}
        data-masks={showMasks || undefined}
      >
        <div ref={skyRef} className={styles.skyBase} />

        {CLOUDS.map((def, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={def.src}
            ref={setCloudRef(i)}
            src={def.src}
            alt=""
            role="presentation"
            className={styles.cloud}
            data-plane={def.plane}
            style={{
              visibility: planeVisibility[def.plane] ? 'visible' : 'hidden',
              zIndex: PLANE_Z[def.plane],
            }}
          />
        ))}

        {/* Phase indicator overlay */}
        <div className={styles.phaseTag} aria-live="polite">
          {phase !== 'idle' && phase}
        </div>
      </div>

      {/* ── Dev controls ──────────────────────────────────────── */}
      {showControls && (
        <div className={styles.controls}>
          <div className={styles.controlRow}>
            <span className={styles.controlLabel}>V3.6.4 Cloud Motion Lab</span>
            <button onClick={isPlaying ? pause : play} className={styles.btn}>
              {isPlaying ? 'Pause' : phase === 'done' ? 'Replay' : 'Play'}
            </button>
            <button onClick={restart} className={styles.btn}>
              Restart
            </button>
          </div>

          {/* Progress bar with phase markers */}
          <div className={styles.progressWrap}>
            <div className={styles.phaseMarkers}>
              {phaseMarkers.map((m) => (
                <div
                  key={m.label}
                  className={styles.phaseMarker}
                  style={{ left: `${m.start * 100}%`, width: `${(m.end - m.start) * 100}%` }}
                  data-active={phase === m.label.toLowerCase() || undefined}
                >
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={progress}
              onChange={(e) => seekTo(Number(e.target.value))}
              className={styles.slider}
            />
          </div>

          <div className={styles.controlRow}>
            <span className={styles.controlLabel}>Planes:</span>
            {(['far', 'mid', 'near'] as const).map((p) => (
              <button
                key={p}
                onClick={() => togglePlane(p)}
                className={styles.btn}
                data-active={planeVisibility[p] || undefined}
              >
                {p}
              </button>
            ))}
            <span className={styles.sep} />
            <button
              onClick={() => setShowMasks(!showMasks)}
              className={styles.btn}
              data-active={showMasks || undefined}
            >
              Masks
            </button>
          </div>

          <div className={styles.controlRow}>
            <span className={styles.info}>
              Phase: <strong>{phase}</strong> | Progress:{' '}
              <strong>{(progress * 100).toFixed(1)}%</strong> |{' '}
              Time: <strong>{(progress * TOTAL_DUR).toFixed(1)}s</strong> / {TOTAL_DUR}s
            </span>
          </div>
        </div>
      )}

      {/* Toggle controls visibility */}
      <button
        className={styles.toggleControls}
        onClick={() => setShowControls(!showControls)}
        aria-label={showControls ? 'Hide controls' : 'Show controls'}
      >
        {showControls ? '▼' : '▲'}
      </button>
    </div>
  )
}
