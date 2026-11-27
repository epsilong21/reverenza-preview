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
  // Far plane — wide atmospheric haze, subdued (V3.7)
  { src: '/cloud-lab/far1-organic.webp', plane: 'far', startX: -30, startY: -5, scale: 2.0, opacity: 0.30, side: -1 },
  { src: '/cloud-lab/far2-organic.webp', plane: 'far', startX: 80, startY: 2, scale: 1.85, opacity: 0.28, side: 1 },
  // Mid plane — main atmospheric body, moderate presence (V3.7)
  { src: '/cloud-lab/mid1-organic.webp', plane: 'mid', startX: -35, startY: 15, scale: 1.55, opacity: 0.62, side: -1 },
  { src: '/cloud-lab/mid2-organic.webp', plane: 'mid', startX: 70, startY: 55, scale: 1.65, opacity: 0.55, side: 1 },
  // Near plane — traversal trajectory, solid core (V3.7.1)
  { src: '/cloud-lab/near1-organic.webp', plane: 'near', startX: -35, startY: 45, scale: 1.35, opacity: 0.90, side: -1 },
  { src: '/cloud-lab/near2-organic.webp', plane: 'near', startX: 90, startY: 18, scale: 1.4, opacity: 0.85, side: 1 },
]

const PLANE_SPEED = { far: 0.2, mid: 0.55, near: 1.0 } as const
const PLANE_Z = { far: 1, mid: 2, near: 3 } as const
const PLANE_OFFSCREEN = { far: 90, mid: 130, near: 155 } as const

/** Ensemble phase durations — rebalanced: quicker entry, longer coverage, deliberate clearing */
const PHASE_DUR = { entry: 2.5, immersion: 3.5, coverage: 4, clearing: 4 } as const
const TOTAL_DUR = PHASE_DUR.entry + PHASE_DUR.immersion + PHASE_DUR.coverage + PHASE_DUR.clearing

/** Occlusion test phase durations (V3.7.2) — longer for clear observation */
const SOLO_DUR = { entry: 3, approach: 4, occlusion: 5, exit: 4 } as const
const SOLO_TOTAL = SOLO_DUR.entry + SOLO_DUR.approach + SOLO_DUR.occlusion + SOLO_DUR.exit

type LabMode = 'ensemble' | 'occlusion'
type Phase = 'idle' | 'entry' | 'immersion' | 'coverage' | 'clearing' | 'approach' | 'occlusion' | 'exit' | 'done'

export function CloudMotionLab() {
  const stageRef = useRef<HTMLDivElement>(null)
  const skyRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const cloudRefs = useRef<(HTMLImageElement | null)[]>([])
  const soloCloudRef = useRef<HTMLImageElement | null>(null)

  const [mode, setMode] = useState<LabMode>('ensemble')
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

  const activeTotalDur = mode === 'occlusion' ? SOLO_TOTAL : TOTAL_DUR

  /* ── Build GSAP timeline ────────────────────────────────────── */
  const buildTimeline = useCallback(() => {
    if (tlRef.current) {
      tlRef.current.kill()
      tlRef.current = null
    }

    if (mode === 'occlusion') {
      buildOcclusionMode()
    } else {
      buildEnsembleMode()
    }

    /* ── Ensemble mode (V3.7.1 — unchanged) ───────────────────── */
    function buildEnsembleMode() {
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

      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        gsap.set(el, {
          xPercent: def.side * PLANE_OFFSCREEN[def.plane],
          yPercent: def.startY,
          scale: def.scale * 0.5,
          opacity: 0,
          rotation: def.side * -4,
        })
      })

      const entryStart = 0
      const immersionStart = PHASE_DUR.entry
      const coverageStart = immersionStart + PHASE_DUR.immersion
      const clearingStart = coverageStart + PHASE_DUR.coverage

      const sky = skyRef.current
      if (sky) {
        tl.to(sky, { opacity: 0.28, duration: PHASE_DUR.entry, ease: 'none' }, entryStart)
        tl.to(sky, { opacity: 0.14, duration: PHASE_DUR.immersion, ease: 'power1.in' }, immersionStart)
        tl.to(sky, { opacity: 0.06, duration: PHASE_DUR.coverage, ease: 'power1.in' }, coverageStart)
        tl.to(sky, { opacity: 0.35, duration: PHASE_DUR.clearing, ease: 'power2.out' }, clearingStart)
      }

      const stage = stageRef.current
      if (stage) {
        tl.to(stage, { backgroundColor: '#cec3b5', duration: PHASE_DUR.immersion, ease: 'power1.in' }, immersionStart)
        tl.to(stage, { backgroundColor: '#c2b5a5', duration: PHASE_DUR.coverage, ease: 'power1.in' }, coverageStart)
        tl.to(stage, { backgroundColor: '#d6cdc2', duration: PHASE_DUR.clearing, ease: 'power2.out' }, clearingStart)
      }

      CLOUDS.forEach((def, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        const speed = PLANE_SPEED[def.plane]
        const entryDelay = speed * 0.5
        const isNear = def.plane === 'near'

        tl.to(el, {
          xPercent: def.startX,
          yPercent: def.startY,
          scale: isNear ? def.scale * 0.85 : def.scale * 0.75,
          opacity: isNear ? def.opacity * 0.75 : def.opacity * 0.4,
          rotation: def.side * -2,
          duration: PHASE_DUR.entry - entryDelay,
          ease: 'power2.out',
        }, entryStart + entryDelay)

        const immersionX = isNear
          ? def.startX + (50 - def.startX) * 0.7
          : def.startX + (50 - def.startX) * 0.5 * speed
        const immersionY = isNear
          ? def.startY + (35 - def.startY) * 0.4
          : def.startY + (40 - def.startY) * 0.3 * speed
        tl.to(el, {
          xPercent: immersionX,
          yPercent: immersionY,
          scale: isNear ? def.scale * 1.2 : def.scale * (1 + 0.3 * speed),
          opacity: isNear ? def.opacity * 0.9 : def.opacity * 0.65,
          rotation: def.side * -0.8,
          duration: PHASE_DUR.immersion,
          ease: 'power1.inOut',
        }, immersionStart)

        const convergeFactor = 0.55 + 0.4 * speed
        const coverageX = isNear
          ? def.startX + (50 - def.startX) * 1.1
          : def.startX + (50 - def.startX) * convergeFactor
        const coverageY = isNear
          ? def.startY + (35 - def.startY) * 0.8
          : def.startY + (40 - def.startY) * (0.3 + 0.35 * speed)
        tl.to(el, {
          xPercent: coverageX,
          yPercent: coverageY,
          scale: isNear ? def.scale * 1.7 : def.scale * (1 + 0.55 * speed),
          opacity: def.opacity,
          rotation: 0,
          duration: PHASE_DUR.coverage,
          ease: isNear ? 'none' : 'power1.in',
        }, coverageStart)

        const clearDelay = (1 - speed) * 0.7
        tl.to(el, {
          xPercent: isNear ? -def.side * 130 : def.side * 70 + def.startX * 0.2,
          yPercent: isNear ? def.startY + def.side * 30 : def.startY - 30 * speed,
          scale: isNear ? def.scale * 2.0 : def.scale * (1.3 + 0.3 * speed),
          opacity: 0,
          rotation: isNear ? -def.side * 2 : def.side * 3,
          duration: PHASE_DUR.clearing - clearDelay,
          ease: 'power2.inOut',
        }, clearingStart + clearDelay)
      })

      tl.set({}, {}, TOTAL_DUR)
      tlRef.current = tl
    }

    /* ── Occlusion mode (V3.7.2) — single near-2 traversal ───── */
    function buildOcclusionMode() {
      const el = soloCloudRef.current
      if (!el) return

      if (reducedMotion) {
        gsap.set(el, { opacity: 0.3, x: 0, y: 0, scale: 1 })
        queueMicrotask(() => setPhase('done'))
        return
      }

      const vw = window.innerWidth
      const cw = el.offsetWidth || 600
      const half = cw / 2

      // cx: compute GSAP x value so the cloud's visual center lands at fraction * vw
      // Visual center = x_translate + half (transform-origin at element center)
      const cx = (fraction: number) => fraction * vw - half

      const exitScale = 2.6

      const tl = gsap.timeline({
        paused: true,
        onUpdate() {
          const p = tl.progress()
          setProgress(p)
          const t = p * SOLO_TOTAL
          if (t < SOLO_DUR.entry) setPhase('entry')
          else if (t < SOLO_DUR.entry + SOLO_DUR.approach) setPhase('approach')
          else if (t < SOLO_DUR.entry + SOLO_DUR.approach + SOLO_DUR.occlusion) setPhase('occlusion')
          else setPhase('exit')
        },
        onComplete() {
          setPhase('done')
          setIsPlaying(false)
        },
      })

      // Initial: fully offscreen right, opacity already solid (no fade-in)
      gsap.set(el, {
        x: vw + 100,
        yPercent: 15,
        scale: 1.0,
        opacity: 0.92,
        rotation: -2,
      })

      const entryStart = 0
      const approachStart = SOLO_DUR.entry
      const occlusionStart = approachStart + SOLO_DUR.approach
      const exitStart = occlusionStart + SOLO_DUR.occlusion

      // Sky reactions — dim during passage, brighten after
      const sky = skyRef.current
      if (sky) {
        tl.to(sky, { opacity: 0.25, duration: SOLO_DUR.entry, ease: 'none' }, entryStart)
        tl.to(sky, { opacity: 0.15, duration: SOLO_DUR.approach, ease: 'power1.in' }, approachStart)
        tl.to(sky, { opacity: 0.08, duration: SOLO_DUR.occlusion, ease: 'power1.in' }, occlusionStart)
        tl.to(sky, { opacity: 0.32, duration: SOLO_DUR.exit, ease: 'power2.out' }, exitStart)
      }

      // Ambient lighting — stage background darkens at peak
      const stage = stageRef.current
      if (stage) {
        tl.to(stage, { backgroundColor: '#cec3b5', duration: SOLO_DUR.approach, ease: 'power1.in' }, approachStart)
        tl.to(stage, { backgroundColor: '#c0b3a3', duration: SOLO_DUR.occlusion, ease: 'power1.in' }, occlusionStart)
        tl.to(stage, { backgroundColor: '#d6cdc2', duration: SOLO_DUR.exit, ease: 'power2.out' }, exitStart)
      }

      // Phase 1: Entry — cloud slides in from right edge
      tl.to(el, {
        x: cx(0.72),
        yPercent: 10,
        scale: 1.2,
        opacity: 0.92,
        rotation: -1.2,
        duration: SOLO_DUR.entry,
        ease: 'power2.out',
      }, entryStart)

      // Phase 2: Approach — grows, sweeps toward center
      tl.to(el, {
        x: cx(0.38),
        yPercent: 4,
        scale: 1.7,
        opacity: 0.94,
        rotation: -0.3,
        duration: SOLO_DUR.approach,
        ease: 'power1.inOut',
      }, approachStart)

      // Phase 3: Occlusion — solid core passes over center, peak coverage
      tl.to(el, {
        x: cx(0.12),
        yPercent: -3,
        scale: 2.2,
        opacity: 0.95,
        rotation: 0.3,
        duration: SOLO_DUR.occlusion,
        ease: 'none',
      }, occlusionStart)

      // Phase 4: Exit — continues displacement left, still opaque
      tl.to(el, {
        x: -(half * (1 + exitScale) + 100),
        yPercent: -10,
        scale: exitScale,
        opacity: 0.92,
        rotation: 0.8,
        duration: SOLO_DUR.exit,
        ease: 'power2.in',
      }, exitStart)

      tl.set({}, {}, SOLO_TOTAL)
      tlRef.current = tl
    }
  }, [mode, reducedMotion])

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

  const switchMode = useCallback((newMode: LabMode) => {
    if (newMode === mode) return
    if (tlRef.current) {
      tlRef.current.kill()
      tlRef.current = null
    }
    setMode(newMode)
    setPhase('idle')
    setProgress(0)
    setIsPlaying(false)
  }, [mode])

  /* ── Phase markers for the progress bar ─────────────────────── */
  const phaseMarkers = mode === 'occlusion' ? [
    { label: 'Entry', start: 0, end: SOLO_DUR.entry / SOLO_TOTAL },
    {
      label: 'Approach',
      start: SOLO_DUR.entry / SOLO_TOTAL,
      end: (SOLO_DUR.entry + SOLO_DUR.approach) / SOLO_TOTAL,
    },
    {
      label: 'Occlusion',
      start: (SOLO_DUR.entry + SOLO_DUR.approach) / SOLO_TOTAL,
      end: (SOLO_DUR.entry + SOLO_DUR.approach + SOLO_DUR.occlusion) / SOLO_TOTAL,
    },
    {
      label: 'Exit',
      start: (SOLO_DUR.entry + SOLO_DUR.approach + SOLO_DUR.occlusion) / SOLO_TOTAL,
      end: 1,
    },
  ] : [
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
        data-mode={mode}
      >
        <div ref={skyRef} className={styles.skyBase} />

        {/* Reference target — lab-only visual reference for occlusion proof */}
        <div className={styles.referenceTarget} aria-hidden="true">
          <div className={styles.reticleH} />
          <div className={styles.reticleV} />
          <div className={styles.reticleCircle} />
          <div className={styles.reticleDot} />
          <span className={styles.reticleTitle}>REVERENZA</span>
          <span className={styles.reticleSub}>OCCLUSION TARGET</span>
          <div className={styles.cornerMark} data-pos="tl" />
          <div className={styles.cornerMark} data-pos="tr" />
          <div className={styles.cornerMark} data-pos="bl" />
          <div className={styles.cornerMark} data-pos="br" />
        </div>

        {/* Ensemble clouds */}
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

        {/* Solo occlusion cloud — near-2 (V3.7.2) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={soloCloudRef}
          src="/cloud-lab/near2-organic.webp"
          alt=""
          role="presentation"
          className={styles.soloCloud}
        />

        {/* Phase indicator overlay */}
        <div className={styles.phaseTag} aria-live="polite">
          {phase !== 'idle' && phase}
        </div>
      </div>

      {/* ── Dev controls ──────────────────────────────────────── */}
      {showControls && (
        <div className={styles.controls}>
          <div className={styles.controlRow}>
            <span className={styles.controlLabel}>
              {mode === 'occlusion' ? 'V3.7.2 Occlusion Test' : 'V3.7.1 Cloud Motion Lab'}
            </span>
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
            <span className={styles.controlLabel}>Mode:</span>
            <button
              onClick={() => switchMode('ensemble')}
              className={styles.btn}
              data-active={mode === 'ensemble' || undefined}
            >
              Ensemble
            </button>
            <button
              onClick={() => switchMode('occlusion')}
              className={styles.btn}
              data-active={mode === 'occlusion' || undefined}
            >
              Occlusion
            </button>
            <span className={styles.sep} />
            {mode === 'ensemble' && (
              <>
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
              </>
            )}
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
              Time: <strong>{(progress * activeTotalDur).toFixed(1)}s</strong> / {activeTotalDur}s
              {mode === 'occlusion' && ' | Cloud: near-2'}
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
