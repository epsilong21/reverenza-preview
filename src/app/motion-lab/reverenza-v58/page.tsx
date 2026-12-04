import type { Metadata } from 'next'
import { EditorialLandingV58 } from '@/components/motion-lab/editorial/EditorialLandingV58'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V58',
  description: 'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLandingV58 />
}
