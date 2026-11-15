import type { Metadata } from 'next'
import { ReverenzaLanding } from '@/components/ReverenzaLanding'

export const metadata: Metadata = {
  title: 'REVERENZA — flujo completo (experimento)',
  description: 'Apertura pictórica V1.2 enlazada con el catálogo real de ocho prendas. Experimento: no forma parte de la landing publicada.',
  robots: { index: false, follow: false },
}

/** Landing completa, experimental (modo `scheduled` por defecto). La composición vive en <ReverenzaLanding/>, compartida con `/` en modo presentación. */
export default function Page() {
  return <ReverenzaLanding />
}
