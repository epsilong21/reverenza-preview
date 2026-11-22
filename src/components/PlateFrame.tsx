import styles from './PlateFrame.module.css'

/**
 * Marco de lámina: rectángulo de línea fina que se dibuja con stroke-dashoffset (pathLength=1 →
 * GSAP/CSS animan de 1 a 0). Sin viewBox: las unidades son píxeles reales, así el trazo discontinuo no
 * se deforma con el escalado. `progress` pinta un segundo trazo en color de acento (p. ej. avance de las
 * últimas 48 h de una cuenta regresiva).
 */
export function PlateFrame({ progress = 0, className = '' }: { progress?: number; className?: string }) {
  const p = Math.max(0, Math.min(1, progress))
  return (
    <svg className={`${styles.frame} ${className}`} width="100%" height="100%" aria-hidden="true">
      <rect data-frame x="0.5" y="0.5" pathLength={1} className={styles.hair} style={{ width: 'calc(100% - 1px)', height: 'calc(100% - 1px)' }} />
      <rect x="0.5" y="0.5" pathLength={1} className={styles.progress} style={{ width: 'calc(100% - 1px)', height: 'calc(100% - 1px)', strokeDasharray: `${p} 1` }} />
    </svg>
  )
}
