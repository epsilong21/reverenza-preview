/**
 * Carga útil de una lámina editorial, ya resuelta EN EL BUILD (V7.2).
 *
 * `EditorialPlate` (V6.5) leía `garments` y `editorialSystem` desde el cliente, así que el catálogo
 * entero —prendas sin publicar incluidas— acababa en el JS público. Aquí se arma, solo para las prendas
 * ya autorizadas, un objeto plano y serializable con exactamente lo que la lámina dibuja. El componente
 * cliente V7.2 consume este objeto y no importa ningún dato.
 *
 * ⚠ Código de SERVIDOR (importa el catálogo). Ver `src/lib/release.ts`.
 */
import type { Garment } from '@/data/garments'
import { COLLECTION_TOTAL } from './release'
import {
  editorialVars,
  numbering,
  specOf,
  type EditorialArt,
  type EditorialVariant,
} from '@/components/motion-lab/editorial/editorialSystem'
import type { CSSProperties } from 'react'

export interface PlatePayload {
  id: string
  name: string
  type: string
  fit: string
  ordinal: string
  total: string
  fabric: { name: string; color: string }
  views: { front: { src: string; width: number; height: number }; back: { src: string; width: number; height: number } }
  print: { front: string; back: string }
  details: string[]
  variant: EditorialVariant
  typeStyle: 'italic' | 'roman'
  reference?: string
  art: { front: EditorialArt | null; back: EditorialArt | null }
  vars: CSSProperties
}

export function platePayload(garment: Garment): PlatePayload {
  const spec = specOf(garment)
  const { ordinal, total } = numbering(garment)
  return {
    id: garment.id,
    name: garment.name,
    type: garment.type,
    fit: garment.fit,
    ordinal,
    total,
    fabric: { name: garment.fabric.name, color: garment.fabric.color },
    views: {
      front: { src: garment.views.front.src, width: garment.views.front.width, height: garment.views.front.height },
      back: { src: garment.views.back.src, width: garment.views.back.width, height: garment.views.back.height },
    },
    // La lámina usa el texto delantero cuando la ficha no documenta estampa trasera (igual que V6.5).
    print: { front: garment.print.front, back: garment.print.back ?? garment.print.front },
    details: garment.print.sleeve ? [...garment.details, 'Estampado en manga (MSTO)'] : [...garment.details],
    variant: spec.variant,
    typeStyle: spec.type,
    reference: spec.reference,
    art: { front: spec.art.front ?? null, back: spec.art.back ?? null },
    vars: editorialVars(garment, spec),
  }
}

/** Hueco editorial de una prenda sin publicar: numeración y fecha, nada más. */
export interface SealedPayload {
  slot: string
  ordinal: string
  total: string
  numeral: string
  teaser: string
  order: number
  revealAtMs: number | null
}

export const sealedTotal = () => String(COLLECTION_TOTAL).padStart(2, '0')
