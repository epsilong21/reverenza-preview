import type { Metadata } from 'next'
import { HeadOfChristGate } from '@/components/motion-lab/head-of-christ/HeadOfChristGate'

// Metadatos NEUTROS a propósito: el HTML estático se exporta aunque la prenda esté sellada, así que no puede nombrarla.
// El título real se fija en el cliente cuando la escena se monta (solo si la prenda está revelada).
export const metadata: Metadata = {
  title: 'REVERENZA — Prenda 03 (experimento V1.6)',
  description: 'Experiencia individual de producto. Experimento: no forma parte de la landing publicada.',
  robots: { index: false, follow: false },
}

/** Ruta experimental. La escena solo se monta si la prenda está revelada en el sistema real (ver HeadOfChristGate). */
export default function Page() {
  return <HeadOfChristGate />
}
