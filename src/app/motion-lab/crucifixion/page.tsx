import type { Metadata } from 'next'
import { CrucifixionGate } from '@/components/motion-lab/crucifixion/CrucifixionGate'

export const metadata: Metadata = {
  title: 'Crucifixion — REVERENZA · MNFSTO ART DEPT',
  description: 'REVERENZA · MNFSTO ART DEPT. Experiencia individual de producto de Crucifixion.',
  robots: { index: false, follow: false },
}

/** Ruta experimental. La escena solo se monta si Crucifixion está revelada en el sistema real (ver CrucifixionGate). */
export default function Page() {
  return <CrucifixionGate />
}
