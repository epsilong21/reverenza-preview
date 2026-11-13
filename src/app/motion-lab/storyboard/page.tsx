import type { Metadata } from 'next'
import { Storyboard } from '@/components/motion-lab/storyboard/Storyboard'

export const metadata: Metadata = {
  title: 'Storyboard — REVERENZA (experimento)',
  description: 'Tres fotogramas estáticos de una escena de campaña. Sin movimiento. No forma parte de la landing.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <Storyboard />
}
