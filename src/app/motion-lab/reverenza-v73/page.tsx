import type { Metadata } from 'next'
import { EditorialLandingV72 } from '@/components/motion-lab/editorial/v72/EditorialLandingV72'

/**
 * V7.3 — la arquitectura protegida de V7.2 con la interfaz en español.
 *
 * La landing es la misma (`v72/EditorialLandingV72`): la compuerta de disponibilidad no cambia, solo
 * cambian los textos y la legibilidad. El nombre `v72` del módulo se conserva porque identifica la
 * arquitectura de lanzamiento, no la versión de interfaz.
 */
export const metadata: Metadata = {
  title: 'REVERENZA — V73',
  description: 'REVERENZA — integración de arquitectura de lanzamiento e interfaz (V7.3).',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV72 />
}
