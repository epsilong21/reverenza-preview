import type { Metadata } from 'next'
import { CloudMaskLab } from './CloudMaskLab'

export const metadata: Metadata = {
  title: 'Cloud Mask Lab V3.6.3 — REVERENZA',
  description: 'Prueba de máscara orgánica vs geométrica para una nube.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CloudMaskLab />
}
