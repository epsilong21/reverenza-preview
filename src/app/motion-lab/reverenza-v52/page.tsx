import type { Metadata } from 'next'
import { EditorialLanding } from '@/components/motion-lab/editorial/EditorialLanding'

export const metadata: Metadata = {
  title: 'REVERENZA — Editorial V52',
  description:
    'REVERENZA by MNFSTO — ART DEPT. Eight garments. A reverence to sacred painting. Cinematic editorial landing.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditorialLanding />
}
