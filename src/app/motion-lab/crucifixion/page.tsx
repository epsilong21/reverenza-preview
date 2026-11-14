import type { Metadata } from 'next'
import { CrucifixionGate } from '@/components/motion-lab/crucifixion/CrucifixionGate'

export const metadata: Metadata = {
  title: 'Crucifixion — REVERENZA (experimento V1.4)',
  description: 'Experiencia individual de producto de Crucifixion. Experimento: no forma parte de la landing publicada.',
  robots: { index: false, follow: false },
}

/** Ruta experimental. La escena solo se monta si Crucifixion está revelada en el sistema real (ver CrucifixionGate). */
export default function Page() {
  return <CrucifixionGate />
}
