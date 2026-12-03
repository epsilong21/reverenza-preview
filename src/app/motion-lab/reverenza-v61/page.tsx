import type { Metadata } from 'next'
import { EditorialLandingV61 } from '@/components/motion-lab/editorial/EditorialLandingV61'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V61',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV61 />
}
