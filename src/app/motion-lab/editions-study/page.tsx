import type { Metadata } from 'next'
import { EditionsStudy } from '@/components/motion-lab/editions/EditionsStudy'

export const metadata: Metadata = {
  title: 'Editions study — REVERENZA (experimento)',
  description: 'Estudio de escena con cámara y paralaje sobre pintura clásica. Experimento: no forma parte de la landing.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <EditionsStudy />
}
