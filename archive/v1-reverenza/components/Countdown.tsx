'use client'
import { describeRemaining, splitRemaining } from '@/lib/reveal'
import styles from './Countdown.module.css'

interface Props {
  remainingMs: number
  revealAtMs: number
  intense: boolean
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Contador reutilizable (presentacional). >48 h: días · horas · minutos.
 * ≤48 h: HH:MM:SS con más presencia. Los dígitos son decorativos (aria-hidden);
 * el texto accesible está en <time> y NO es una región aria-live (sin anuncios por segundo).
 */
export function Countdown({ remainingMs, revealAtMs, intense }: Props) {
  const { days, hours, minutes, seconds } = splitRemaining(remainingMs)
  const iso = new Date(revealAtMs).toISOString()
  const cells = intense
    ? [
        { v: pad(days * 24 + hours), l: 'horas', key: 'h' },
        { v: pad(minutes), l: 'min', key: 'm' },
        { v: pad(seconds), l: 'seg', key: 's', tick: true },
      ]
    : [
        { v: pad(days), l: days === 1 ? 'día' : 'días', key: 'd' },
        { v: pad(hours), l: 'horas', key: 'h' },
        { v: pad(minutes), l: 'min', key: 'm' },
      ]

  return (
    <time dateTime={iso} className={`${styles.root} ${intense ? styles.intense : ''}`}>
      <span className="sr-only">{describeRemaining(remainingMs)}</span>
      <span className={styles.cells} aria-hidden="true">
        {cells.map((c, i) => (
          <span className={styles.cellWrap} key={c.key}>
            {i > 0 && <span className={styles.sep}>{intense ? ':' : '·'}</span>}
            <span className={styles.cell}>
              <span key={c.tick ? c.v : undefined} className={`${styles.digits} ${c.tick ? styles.tick : ''}`}>
                {c.v}
              </span>
              <span className={styles.label}>{c.l}</span>
            </span>
          </span>
        ))}
      </span>
    </time>
  )
}
