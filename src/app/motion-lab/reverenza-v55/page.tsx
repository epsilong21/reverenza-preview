import type { Metadata } from 'next'
import { EditorialLandingV55 } from '@/components/motion-lab/editorial/EditorialLandingV55'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V55',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV55 />
}
