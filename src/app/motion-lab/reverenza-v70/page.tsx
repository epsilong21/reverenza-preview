import type { Metadata } from 'next'
import { EditorialLandingV70 } from '@/components/motion-lab/editorial/EditorialLandingV70'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V70',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV70 />
}
