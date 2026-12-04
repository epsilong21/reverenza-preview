import type { Metadata } from 'next'
import { EditorialLandingV54 } from '@/components/motion-lab/editorial/EditorialLandingV54'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V54',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV54 />
}
