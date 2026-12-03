import type { Metadata } from 'next'
import { EditorialLandingV71 } from '@/components/motion-lab/editorial/EditorialLandingV71'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V71',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV71 />
}
