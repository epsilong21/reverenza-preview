'use client'
import type { CSSProperties } from 'react'
import { Countdown } from '@/components/Countdown'
import { useClock } from '@/lib/clock'
import { resolveReveal } from '@/lib/reveal'
import type { SealedPayload } from '@/lib/editorialPayload'
import { SEALED_THEME } from '@/lib/releaseShapes'
import plate from '../EditorialPlate.module.css'
import own from './EditorialSealedV80.module.css'
import field from './SealedSlotV80.module.css'
import { EditorialHeadV72 } from '../v72/EditorialPlateV72'
import { useReleaseWatch } from '../v72/useReleaseWatch'

/**
 * Lámina SELLADA V8.0 "The Unrevealed".
 *
 * Mismo protocolo de seguridad que V7.2: no hay imagen, silueta ni nombre de la pieza.
 * El campo visual es puro CSS; la forma es la misma para todas las piezas selladas.
 *
 * Cambios respecto a V7.2:
 * - Campo atmosférico con marco de línea fina y microinteracciones hover.
 * - Estado "sin fecha" tratado como composición tipográfica deliberada, no como
 *   placeholder ("Fecha por confirmar" → dashes largas + texto espaciado).
 * - Copia más editorial y específica por estado.
 * - Sin caracteres Unicode fuera del subconjunto latin (↓ ↑ → reemplazados en CSS).
 */
export function EditorialSealedV80({ slot }: { slot: SealedPayload }) {
  const { now, overrides } = useClock()
  const at = slot.slot in overrides ? overrides[slot.slot] : slot.revealAtMs
  const reveal = resolveReveal(at, now)
  const soon = reveal.state === 'soon'
  /* Solo la ÚLTIMA pieza cierra la colección. Antes, los dos huecos sellados repetían la misma
     frase y los dos decían cerrarla: era falso en el 07 y sonaba a plantilla. */
  const isLast = slot.ordinal === slot.total

  useReleaseWatch(slot.order, reveal.state === 'revealed')

  const vars = {
    '--bg': SEALED_THEME.bg,
    '--fg': SEALED_THEME.fg,
    '--accent': SEALED_THEME.accent,
    '--light-x': '50%',
    '--light-y': '44%',
    '--light-size': '62%',
    '--light-strength': '18%',
    '--light-tint': 'var(--accent)',
    '--scale': '620px',
    '--len': 9,
    '--word': 6,
  } as CSSProperties

  return (
    <section
      id={`prenda-${slot.ordinal}`}
      className={`${plate.plate} ${plate.sealed}`}
      style={vars}
      data-variant="portrait"
      data-type="italic"
      data-state={reveal.state === 'revealed' ? 'countdown' : reveal.state}
      data-intense={reveal.intense}
      aria-labelledby={`${slot.slot}-title`}
    >
      <div className={plate.sheet}>
        <EditorialHeadV72
          ordinal={slot.ordinal}
          total={slot.total}
          state={soon ? 'Sin fecha anunciada' : 'Próxima revelación'}
        />

        <div className={plate.sealedBody}>
          {/* Campo atmosférico: forma neutra, sin imagen ni silueta */}
          <div
            className={`${own.fieldWrap}`}
            role="img"
            aria-label={`${slot.teaser}: prenda pendiente de revelación`}
          >
            <div className={field.field} data-intense={reveal.intense}>
              <span className={field.frameT} aria-hidden="true" />
              <span className={field.frameB} aria-hidden="true" />
              <span className={field.frameL} aria-hidden="true" />
              <span className={field.frameR} aria-hidden="true" />
              <span className={field.grain} aria-hidden="true" />
              <span className={field.ghost} aria-hidden="true">{slot.numeral}</span>
              <span className={field.scan} aria-hidden="true" />
            </div>
          </div>

          {/* Copia editorial */}
          <div className={plate.sealedCopy}>
            <h2
              id={`${slot.slot}-title`}
              className={plate.title}
              data-words={1}
            >
              <span className={plate.titleLine}>{slot.teaser}</span>
            </h2>

            {!soon && (
              <p className={plate.sealedState}>Próxima revelación</p>
            )}

            <p className={plate.noteBody}>
              {soon
                ? isLast
                  ? 'Esta pieza cierra la colección. Su revelación está por anunciarse.'
                  : 'Su revelación está por anunciarse.'
                : 'Una pieza de la colección está a punto de descubrirse.'}
            </p>

            {/* Estado de fecha: countdown o "sin fecha" tipográfico */}
            {!soon && at !== null ? (
              <div className={own.cdWrap}>
                <Countdown
                  remainingMs={reveal.remainingMs}
                  revealAtMs={at}
                  intense={reveal.intense}
                />
              </div>
            ) : (
              <p className={own.tba} aria-label="Fecha de revelación por anunciarse">
                <span className={own.tbaDashes} aria-hidden="true">——&nbsp;——</span>
                <span className={own.tbaText}>Sin fecha anunciada</span>
              </p>
            )}

            <p className={`${plate.noteFoot} ${own.noteFoot}`}>
              {soon
                ? 'Regresa a esta página para ser de los primeros en descubrirla.'
                : 'Regresa cuando la cuenta termine para verla antes que nadie.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
