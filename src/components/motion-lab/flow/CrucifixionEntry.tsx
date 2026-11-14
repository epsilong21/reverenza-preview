'use client'
import Link from 'next/link'
import { garmentById } from '@/data/garments'
import { useReveal } from '@/lib/useReveal'

const G = garmentById('crucifixion')

/**
 * V1.4.1 — Entrada a la experiencia individual de Crucifixion, bajo su sala del catálogo experimental.
 * Solo existe si la prenda está REVELADA (mismo reloj y fecha que la sala): sellada → no se renderiza nada (ni nombre ni enlace).
 */
export function CrucifixionEntry() {
  const r = useReveal(G ?? { id: 'crucifixion', revealAt: null })
  if (!G || r.state !== 'revealed') return null
  return (
    <div style={{ background: '#ece6d8', color: '#0c0a09', padding: '14px var(--gutter)', borderTop: '1px solid rgb(12 10 9 / 0.2)', display: 'flex', justifyContent: 'flex-end' }}>
      <Link
        href="/motion-lab/crucifixion"
        prefetch={false}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6em', minHeight: 44, font: '500 12px/1 var(--font-mono)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'inherit', borderBottom: '1px solid currentColor', textDecoration: 'none' }}
      >
        Entrar en la experiencia de Crucifixion <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}
