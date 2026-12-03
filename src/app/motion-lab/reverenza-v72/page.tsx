import type { Metadata } from 'next'
import { EditorialLandingV72 } from '@/components/motion-lab/editorial/v72/EditorialLandingV72'

export const metadata: Metadata = {
  title: 'REVERENZA — Release V72',
  description: 'REVERENZA — prueba de protección de lanzamientos (V7.2).',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV72 />
}
