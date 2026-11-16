import type { Metadata } from 'next'
import { HeadOfChristGate } from '@/components/motion-lab/head-of-christ/HeadOfChristGate'

// Metadatos NEUTROS a propósito: el HTML estático se exporta aunque la prenda esté sellada, así que no puede nombrarla.
// El título real se fija en el cliente cuando la escena se monta (solo si la prenda está revelada).
export const metadata: Metadata = {
  title: 'REVERENZA · MNFSTO ART DEPT — Prenda 03',
  description: 'REVERENZA · MNFSTO ART DEPT. Experiencia individual de producto.',
  robots: { index: false, follow: false },
}

/** Ruta experimental. La escena solo se monta si la prenda está revelada en el sistema real (ver HeadOfChristGate). */
export default function Page() {
  return <HeadOfChristGate />
}
