'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import gsap from 'gsap'
import styles from './CloudMotionLab.module.css'

/* ── Cloud definitions per depth plane ────────────────────────── */

interface CloudDef {
  src: string
  plane: 'far' | 'mid' | 'near'
  /** Initial position (% of viewport) */
  startX: number
  startY: number
  /** Scale at rest */
  scale: number
  /** Base opacity (will be animated) */
  opacity: number
}

const CLOUDS: CloudDef[] = [
  // Far plane — slow, subtle, distant haze
  { src: '/cloud-lab/far-1.webp', plane: 'far', startX: -15, startY: 2, scale: 1.4, opacity: 0.22 },
  { src: '/cloud-lab/far-2.webp', plane: 'far', startX: 72, startY: 8, scale: 1.2, opacity: 0.2 },
  // Mid plane — moderate speed, main atmospheric mass
  { src: '/cloud-lab/mid-1.webp', plane: 'mid', startX: -25, startY: 12, scale: 1.15, opacity: 0.28 },
  { src: '/cloud-lab/mid-2.webp', plane: 'mid', startX: 68, startY: 58, scale: 1.3, opacity: 0.25 },
  // Near plane — fast, close, enveloping
  { src: '/cloud-lab/near-1.webp', plane: 'near', startX: -15, startY: 55, scale: 1.1, opacity: 0.35 },
  { src: '/cloud-lab/near-2.webp', plane: 'near', startX: 58, startY: 40, scale: 1.15, opacity: 0.32 },
]

/** Speed multiplier per depth plane */
const PLANE_SPEED = { far: 0.3, mid: 0.65, near: 1.0 } as const

/** Phase durations in seconds */
const PHASE_DUR = { entry: 3, immersion: 4, coverage: 3, clearing: 4 } as const
const TOTAL_DUR = PHASE_DUR.entry + PHASE_DUR.immersion + PHASE_DUR.coverage + PHASE_DUR.clearing

type Phase = 'idle' | 'entry' | 'immersion' | 'coverage' | 'clearing' | 'done'

export function CloudMotionLab() {
  const stageRef = useRef<HTMLDivElement>(null)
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

        // Determine phase from progress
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

    // Set initial state: all clouds off-screen or invisible
    CLOUDS.forEach((def, i) => {
      const el = cloudRefs.current[i]
      if (!el) return

      // Start fully transparent and displaced off-screen
      const offX = def.startX < 50 ? -120 : 120
      gsap.set(el, {
        xPercent: offX,
        yPercent: def.startY,
        scale: def.scale * 0.8,
        opacity: 0,
      })
    })

    const entryStart = 0
    const immersionStart = PHASE_DUR.entry
    const coverageStart = immersionStart + PHASE_DUR.immersion
    const clearingStart = coverageStart + PHASE_DUR.coverage

    CLOUDS.forEach((def, i) => {
      const el = cloudRefs.current[i]
      if (!el) return
      const speed = PLANE_SPEED[def.plane]

      // ── PHASE 1: Entry — clouds drift in from edges
      tl.to(
        el,
        {
          xPercent: def.startX,
          yPercent: def.startY,
          scale: def.scale,
          opacity: def.opacity * 0.6,
          duration: PHASE_DUR.entry,
          ease: 'power2.out',
        },
        entryStart + (1 - speed) * 0.8, // far arrives first (earlier stagger)
      )

      // ── PHASE 2: Immersion — clouds continue drifting inward, opacity rises
      const immersionX = def.startX + (50 - def.startX) * 0.4 * speed
      tl.to(
        el,
        {
          xPercent: immersionX,
          yPercent: def.startY + (50 - def.startY) * 0.2 * speed,
          scale: def.scale * (1 + 0.1 * speed),
          opacity: def.opacity * 0.85,
          duration: PHASE_DUR.immersion,
          ease: 'power1.inOut',
        },
        immersionStart,
      )

      // ── PHASE 3: Coverage — clouds converge to center, near-maximum opacity
      const coverageX = def.startX + (50 - def.startX) * 0.7 * speed
      tl.to(
        el,
        {
          xPercent: coverageX,
          yPercent: def.startY + (50 - def.startY) * 0.4 * speed,
          scale: def.scale * (1 + 0.2 * speed),
          opacity: def.opacity,
          duration: PHASE_DUR.coverage,
          ease: 'power1.in',
        },
        coverageStart,
      )

      // ── PHASE 4: Clearing — clouds part and fade, sky opens
      const clearDir = def.startX < 50 ? -1 : 1
      tl.to(
        el,
        {
          xPercent: def.startX + clearDir * 40 * speed,
          yPercent: def.startY - 15 * speed,
          scale: def.scale * 1.1,
          opacity: 0,
          duration: PHASE_DUR.clearing,
          ease: 'power2.inOut',
        },
        clearingStart,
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
        <div className={styles.skyBase} />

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
            <span className={styles.controlLabel}>V3.6 Cloud Motion Lab</span>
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
