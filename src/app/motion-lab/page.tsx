import type { Metadata } from 'next'
import { MotionLab } from '@/components/motion-lab/MotionLab'

export const metadata: Metadata = {
  title: 'Motion Lab — REVERENZA (experimento)',
  description: 'Laboratorio local de movimiento. No forma parte de la landing.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <MotionLab />
}
