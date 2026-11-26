import type { Metadata } from 'next'
import { CloudMotionLab } from './CloudMotionLab'

export const metadata: Metadata = {
  title: 'Cloud Motion Lab V3.6 — REVERENZA',
  description:
    'Prototipo de movimiento de nubes envolvente con 4 fases. No forma parte de la landing.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CloudMotionLab />
}
