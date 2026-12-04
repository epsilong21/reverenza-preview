import type { Metadata } from 'next'
import { EditorialLandingV53 } from '@/components/motion-lab/editorial/EditorialLandingV53'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V53',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV53 />
}
