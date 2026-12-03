'use client'
import type { CSSProperties } from 'react'
import { Countdown } from '@/components/Countdown'
import { useClock } from '@/lib/clock'
import { resolveReveal } from '@/lib/reveal'
import type { SealedPayload } from '@/lib/editorialPayload'
import { SEALED_THEME } from '@/lib/releaseShapes'
import styles from '../EditorialPlate.module.css'
import sealed from './SealedSlot.module.css'
import own from './EditorialSealedV72.module.css'
import { EditorialHeadV72 } from './EditorialPlateV72'
import { useReleaseWatch } from './useReleaseWatch'

/**
 * Lámina SELLADA (V7.2) — misma pauta y mismos textos que V7.1, sin ningún recurso de la pieza.
 *
 * V6.5 dibujaba la silueta real (`<prenda>-silhouette.webp`): un archivo derivado de la fotografía
 * reservada, que además enseña el corte. Aquí la lámina sellada no pide ninguna imagen: la forma se
 * dibuja con CSS y es la misma para todas, así que el HTML, el JS y el despliegue no contienen nada
 * de la prenda. El tono también es común, para que la paleta no la delate.
 */
export function EditorialSealedV72({ slot }: { slot: SealedPayload }) {
  const { now, overrides } = useClock()
  const at = slot.slot in overrides ? overrides[slot.slot] : slot.revealAtMs
  const reveal = resolveReveal(at, now)
  const soon = reveal.state === 'soon'

  // La cuenta llegó a cero: el desbloqueo lo trae el despliegue, no el navegador.
  useReleaseWatch(slot.order, reveal.state === 'revealed')

  const vars = {
    '--bg': SEALED_THEME.bg,
    '--fg': SEALED_THEME.fg,
    '--accent': SEALED_THEME.accent,
    '--light-x': '50%',
    '--light-y': '44%',
    '--light-size': '60%',
    '--light-strength': '20%',
    '--light-tint': 'var(--accent)',
    '--scale': '620px',
    '--len': 9,
    '--word': 6,
  } as CSSProperties

  return (
    <section
      id={`prenda-${slot.ordinal}`}
      className={`${styles.plate} ${styles.sealed}`}
      style={vars}
      data-variant="portrait"
      data-type="italic"
      data-state={reveal.state === 'revealed' ? 'countdown' : reveal.state}
      data-intense={reveal.intense}
      aria-labelledby={`${slot.slot}-title`}
    >
      <div className={styles.sheet}>
        <EditorialHeadV72
          ordinal={slot.ordinal}
          total={slot.total}
          state={soon ? 'Próximamente' : 'Próxima revelación'}
        />

        <div className={styles.sealedBody}>
          <div
            className={`${styles.silhouette} ${own.generic}`}
            role="img"
            aria-label={`${slot.teaser}: prenda aún oculta`}
          >
            <span className={sealed.veil} aria-hidden="true">
              <span className={sealed.veilGhost}>{slot.numeral}</span>
              <span className={sealed.veilScan} />
            </span>
          </div>

          <div className={styles.sealedCopy}>
            <h2 id={`${slot.slot}-title`} className={styles.title} data-words={1}>
              <span className={styles.titleLine}>{slot.teaser}</span>
            </h2>
            {!soon && <p className={styles.sealedState}>Próxima revelación</p>}
            <p className={styles.noteBody}>Una nueva pieza está por descubrirse.</p>
            {!soon && at !== null ? (
              <Countdown remainingMs={reveal.remainingMs} revealAtMs={at} intense={reveal.intense} />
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
