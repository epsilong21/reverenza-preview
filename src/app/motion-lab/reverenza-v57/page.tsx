import type { Metadata } from 'next'
import { EditorialLandingV57 } from '@/components/motion-lab/editorial/EditorialLandingV57'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V57',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV57 />
}
