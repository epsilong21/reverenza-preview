import type { Metadata } from 'next'
import { EditorialLandingV80 } from '@/components/motion-lab/editorial/v80/EditorialLandingV80'

/**
 * V8.0 "The Unrevealed" — rediseño de la presentación sellada de las prendas 07 y 08.
 *
 * Misma arquitectura de lanzamiento de V7.3: la compuerta de disponibilidad no cambia.
 * Solo cambia la presentación del hueco sellado: composición atmosférica, identidad visual
 * reconocible, estado "sin fecha" tipográfico y microinteracciones discretas.
 */
export const metadata: Metadata = {
  title: 'REVERENZA — V80',
  description: 'REVERENZA — The Unrevealed: presentación sellada de la colección (V8.0).',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV80 />
}
