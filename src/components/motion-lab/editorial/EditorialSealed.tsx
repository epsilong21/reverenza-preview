'use client'
import type { Garment } from '@/data/garments'
import type { ItemReveal } from '@/lib/useReveal'
import { Countdown } from '@/components/Countdown'
import { editorialVars, specOf } from './editorialSystem'
import { EditorialHead } from './EditorialPlate'
import styles from './EditorialPlate.module.css'

/**
 * Lámina SELLADA — la misma pauta editorial que la lámina revelada, sin revelar la pieza.
 *
 * Solo se dibuja la silueta (máscara CSS de la forma): la imagen de la prenda no se descarga y el nombre
 * no se publica hasta la revelación. El estado se deriva de la fecha absoluta (`src/lib/reveal.ts`), así
 * que recargar no reinicia nada. No se inventa fecha, precio ni disponibilidad.
 */
export function EditorialSealed({ garment, reveal }: { garment: Garment; reveal: ItemReveal }) {
  const spec = specOf(garment)
  const soon = reveal.state === 'soon'
  const vars = {
    ...editorialVars(garment, spec),
    '--sil': `url(${garment.views.silhouette})`,
  } as React.CSSProperties

  return (
    <section
      id={`prenda-${garment.id}`}
      className={`${styles.plate} ${styles.sealed}`}
      style={vars}
      data-variant={spec.variant}
      data-type={spec.type}
      data-state={reveal.state}
      data-intense={reveal.intense}
      aria-labelledby={`${garment.id}-title`}
    >
      <div className={styles.sheet}>
        <EditorialHead garment={garment} state={soon ? 'Próximamente' : 'Próxima revelación'} />

        <div className={styles.sealedBody}>
          <div
            className={styles.silhouette}
            role="img"
            aria-label={`${garment.teaser}: prenda aún oculta`}
          >
            <span className={styles.silFill} aria-hidden="true" />
          </div>

          <div className={styles.sealedCopy}>
            <h2 id={`${garment.id}-title`} className={styles.title} data-words={1}>
              <span className={styles.titleLine}>{garment.teaser}</span>
            </h2>
            {/* El estado ya está en la pauta de cabecera; aquí solo se rotula la cuenta regresiva. */}
            {!soon && <p className={styles.sealedState}>Próxima revelación</p>}
            <p className={styles.noteBody}>Una nueva pieza está por descubrirse.</p>
            {!soon && reveal.revealAtMs !== null ? (
              <Countdown remainingMs={reveal.remainingMs} revealAtMs={reveal.revealAtMs} intense={reveal.intense} />
            ) : (
              <p className={styles.tba}>Fecha por confirmar</p>
            )}
            <p className={styles.noteFoot}>
              {soon ? 'Vuelve pronto.' : 'Regresa cuando termine la cuenta regresiva.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
