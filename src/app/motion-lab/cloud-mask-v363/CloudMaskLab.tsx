'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import gsap from 'gsap'
import styles from './CloudMaskLab.module.css'

const ORGANIC_SRC = '/cloud-lab/near2-organic.webp'
const GEOMETRIC_SRC = '/cloud-lab/near-2.webp'

type BgMode = 'crema' | 'dark' | 'checker'
type Phase = 'idle' | 'entry' | 'approach' | 'clearing' | 'done'

const DUR_FULL = { entry: 3, approach: 4, clearing: 3 } as const
const DUR_REDUCED = { entry: 0.001, approach: 0.001, clearing: 0.001 } as const

function getReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function CloudMaskLab() {
  const cloudRef = useRef<HTMLImageElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  const [src, setSrc] = useState(ORGANIC_SRC)
  const [bg, setBg] = useState<BgMode>('crema')
  const [blend, setBlend] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [cloudHeight, setCloudHeight] = useState(65)
  const [reducedMotion] = useState(getReducedMotion)

  const buildTimeline = useCallback(() => {
    tlRef.current?.kill()
    tlRef.current = null
    const el = cloudRef.current
    if (!el) return

    const DUR = reducedMotion ? DUR_REDUCED : DUR_FULL
    const TOTAL = DUR.entry + DUR.approach + DUR.clearing

    // Reduced-motion: show cloud in approach position (visible, centered)
    if (reducedMotion) {
      gsap.set(el, { xPercent: -20, yPercent: -50, scale: 1.15, opacity: 1, rotation: 0.5 })
    } else {
      gsap.set(el, { xPercent: 120, yPercent: -50, scale: 0.7, opacity: 0, rotation: -2 })
    }

    const tl = gsap.timeline({
      paused: true,
      onUpdate() {
        const p = tl.progress()
        setProgress(p)
        const t = p * TOTAL
        if (t < DUR.entry) setPhase('entry')
        else if (t < DUR.entry + DUR.approach) setPhase('approach')
        else setPhase('clearing')
      },
      onComplete() {
        setPhase('done')
        setIsPlaying(false)
      },
    })

    // Entry: drift in from right
    tl.to(el, {
      xPercent: 10, yPercent: -50, scale: 0.9, opacity: 1, rotation: -0.5,
      duration: DUR.entry, ease: 'power2.out',
    }, 0)

    // Approach: grow toward viewer, drift to center
    tl.to(el, {
      xPercent: -20, yPercent: -50, scale: 1.15, opacity: 1, rotation: 0.5,
      duration: DUR.approach, ease: 'power1.inOut',
    }, DUR.entry)

    // Clearing: exit left, fade
    tl.to(el, {
      xPercent: -130, yPercent: -50, scale: 1.3, opacity: 0, rotation: 2,
      duration: DUR.clearing, ease: 'power2.in',
    }, DUR.entry + DUR.approach)

    tl.set({}, {}, TOTAL)
    tlRef.current = tl
  }, [reducedMotion])

  useEffect(() => {
    buildTimeline()
    return () => { tlRef.current?.kill() }
  }, [buildTimeline])

  const play = useCallback(() => {
    if (!tlRef.current) return
    if (tlRef.current.progress() >= 1) tlRef.current.progress(0)
    tlRef.current.play()
    setIsPlaying(true)
  }, [])

  const restart = useCallback(() => {
    if (!tlRef.current) return
    tlRef.current.progress(0).play()
    setIsPlaying(true)
    setPhase('entry')
  }, [])

  const seekTo = useCallback((v: number) => {
    if (!tlRef.current) return
    tlRef.current.pause()
    tlRef.current.progress(v)
    setIsPlaying(false)
  }, [])

  return (
    <div className={styles.root}>
      <div className={styles.stage} data-bg={bg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={cloudRef}
          src={src}
          alt=""
          role="presentation"
          className={styles.cloud}
          data-blend={blend ? 'multiply' : undefined}
          style={{ height: `${cloudHeight}%` }}
        />
        <span className={styles.label}>
          {src === ORGANIC_SRC ? 'ORGANIC MASK' : 'GEOMETRIC MASK'} · {blend ? 'multiply' : 'normal'} · {bg}
        </span>
      </div>

      <div className={styles.controls}>
        <div className={styles.controlRow}>
          <span className={styles.controlLabel}>V3.6.3 Cloud Mask Lab</span>
          <button onClick={isPlaying ? () => { tlRef.current?.pause(); setIsPlaying(false) } : play} className={styles.btn}>
            {isPlaying ? 'Pause' : phase === 'done' ? 'Replay' : 'Play'}
          </button>
          <button onClick={restart} className={styles.btn}>Restart</button>
        </div>

        <input type="range" min={0} max={1} step={0.001} value={progress}
          onChange={e => seekTo(Number(e.target.value))} className={styles.slider} />

        <div className={styles.controlRow}>
          <span className={styles.controlLabel}>Mask:</span>
          <button onClick={() => setSrc(ORGANIC_SRC)} className={styles.btn}
            data-active={src === ORGANIC_SRC || undefined}>Organic</button>
          <button onClick={() => setSrc(GEOMETRIC_SRC)} className={styles.btn}
            data-active={src === GEOMETRIC_SRC || undefined}>Geometric</button>

          <span className={styles.sep} />

          <span className={styles.controlLabel}>Blend:</span>
          <button onClick={() => setBlend(false)} className={styles.btn}
            data-active={!blend || undefined}>Normal</button>
          <button onClick={() => setBlend(true)} className={styles.btn}
            data-active={blend || undefined}>Multiply</button>
        </div>

        <div className={styles.controlRow}>
          <span className={styles.controlLabel}>BG:</span>
          {(['crema', 'dark', 'checker'] as const).map(b => (
            <button key={b} onClick={() => setBg(b)} className={styles.btn}
              data-active={bg === b || undefined}>{b}</button>
          ))}
          <span className={styles.sep} />
          <span className={styles.controlLabel}>Size:</span>
          <input type="range" min={30} max={100} value={cloudHeight}
            onChange={e => setCloudHeight(Number(e.target.value))}
            style={{ width: 80, height: 14 }} />
          <span className={styles.info}>{cloudHeight}%</span>
        </div>

        <div className={styles.controlRow}>
          <span className={styles.info}>
            Phase: <strong>{phase}</strong> | Progress: <strong>{(progress * 100).toFixed(1)}%</strong>
            {reducedMotion && <> | <strong>reduced-motion</strong></>}
          </span>
        </div>
      </div>
    </div>
  )
}
