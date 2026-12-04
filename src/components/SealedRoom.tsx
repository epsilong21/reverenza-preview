'use client'
import { garments, type Garment, OFFICIAL_TOTAL } from '@/data/garments'
import type { ItemReveal } from '@/lib/useReveal'
import { Countdown } from './Countdown'
import styles from './GarmentRoom.module.css'

/**
 * Sala de prenda SELLADA (próximamente / cuenta regresiva). Muestra solo la silueta (máscara CSS de la
 * forma de la prenda, sin su diseño) + contador. El scroll solo la presenta: no toca el tiempo.
 */
export function SealedRoom({ garment, reveal }: { garment: Garment; reveal: ItemReveal }) {
  const index = garments.findIndex((g) => g.id === garment.id) + 1
  const soon = reveal.state === 'soon'
  const themeVars = {
    '--bg': garment.theme.bg,
    '--fg': garment.theme.fg,
    '--accent': garment.theme.accent,
    '--sil': `url(${garment.views.silhouette})`,
  } as React.CSSProperties

  return (
    <section
      id={`prenda-${garment.id}`}
      className={`${styles.room} ${styles.sealed}`}
      data-layout={garment.presentation.layout}
      data-state={reveal.state}
      data-intense={reveal.intense}
      style={themeVars}
      aria-labelledby={`${garment.id}-title`}
    >
      <div className={styles.sealedInner}>
        <p className={styles.kicker}>
          <span>
            Prenda {String(index).padStart(2, '0')} / {String(OFFICIAL_TOTAL).padStart(2, '0')}
          </span>
          <span>{soon ? 'Próximamente' : 'Próxima revelación'}</span>
        </p>

        <div className={styles.sealedBody}>
          <div className={styles.silhouette} role="img" aria-label={`${garment.teaser}: prenda aún oculta`}>
            <span className={styles.silFill} aria-hidden="true" />
          </div>
          <div className={styles.sealedCopy}>
            <h2 id={`${garment.id}-title`} className={styles.sealedTitle}>
              {garment.teaser}
            </h2>
            <p className={styles.lockedTitle}>{soon ? 'Próximamente' : 'Próxima revelación'}</p>
            <p className={styles.lockedCopy}>Una nueva pieza está por descubrirse.</p>
            {!soon && reveal.revealAtMs !== null ? (
              <Countdown remainingMs={reveal.remainingMs} revealAtMs={reveal.revealAtMs} intense={reveal.intense} />
            ) : (
              <p className={styles.tba}>Fecha por confirmar</p>
            )}
            <p className={styles.lockedCopy}>{soon ? 'Vuelve pronto.' : 'Regresa cuando termine la cuenta regresiva.'}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
