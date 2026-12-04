import type { Metadata } from 'next'
import { EditorialLandingV59 } from '@/components/motion-lab/editorial/EditorialLandingV59'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V59',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV59 />
}
