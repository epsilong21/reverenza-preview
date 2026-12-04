import type { Metadata } from 'next'
import { EditorialLandingV56 } from '@/components/motion-lab/editorial/EditorialLandingV56'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V56',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV56 />
}
