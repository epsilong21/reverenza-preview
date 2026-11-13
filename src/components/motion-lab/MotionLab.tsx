'use client'
import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'
import { ExperimentA } from './ExperimentA'
import { ExperimentB } from './ExperimentB'
import styles from './MotionLab.module.css'

type Id = 'a' | 'b'
const TABS: { id: Id; label: string }[] = [
  { id: 'a', label: 'A · Entrar en la obra' },
  { id: 'b', label: 'B · Editorial en movimiento' },
]

/**
 * Motion Lab (V3.0, experimento aislado): selector A/B, reinicio, progreso y regreso a la landing.
 * Cada experimento se monta con una `key` nueva: al cambiar o reiniciar se desmontan sus timelines y ScrollTriggers.
 */
export function MotionLab() {
  const [exp, setExp] = useState<Id>('a')
  const [run, setRun] = useState(0)
  const bar = useRef<HTMLSpanElement>(null)
  const pct = useRef<HTMLSpanElement>(null)

  const onProgress = useCallback((p: number) => {
    bar.current?.style.setProperty('transform', `scaleX(${p.toFixed(4)})`)
    if (pct.current) pct.current.textContent = `${Math.round(p * 100)} %`
  }, [])

  const restart = (next?: Id) => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    onProgress(0)
    if (next) setExp(next)
    setRun((r) => r + 1)
  }

  return (
    <div className={styles.lab}>
      <header className={styles.bar}>
        <Link className={styles.back} href="/">
          ← Landing
        </Link>
        <div className={styles.tabs} role="group" aria-label="Experimento">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-pressed={exp === t.id} onClick={() => restart(t.id)}>
              <span className={styles.long}>{t.label}</span><span className={styles.short} aria-hidden="true">{t.id.toUpperCase()}</span>
            </button>
          ))}
        </div>
        <button type="button" className={styles.reset} onClick={() => restart()}>
          Reiniciar
        </button>
        <span className={styles.pct} ref={pct} aria-hidden="true">
          0 %
        </span>
        <span className={styles.track} aria-hidden="true">
          <span ref={bar} className={styles.fill} />
        </span>
      </header>
      <h1 className="sr-only">Motion Lab REVERENZA — experimento {exp.toUpperCase()}</h1>
      <main>{exp === 'a' ? <ExperimentA key={`a${run}`} onProgress={onProgress} /> : <ExperimentB key={`b${run}`} onProgress={onProgress} />}</main>
    </div>
  )
}
