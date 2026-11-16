'use client'
import Link from 'next/link'
import { garmentById } from '@/data/garments'
import { useReveal } from '@/lib/useReveal'
import styles from './ExperienceEntry.module.css'

/**
 * V1.6.1 — Entrada a la experiencia individual de una prenda, bajo su sala del catálogo experimental.
 * Solo existe si la prenda está REVELADA (mismo reloj y misma fecha que la sala): sellada → no se renderiza nada (ni nombre ni enlace),
 * y no se pide ninguna imagen ni se precarga la ruta (`prefetch={false}`).
 * ⚠ Es ocultación en la interfaz, no protección del archivo (docs/limitaciones-desbloqueo.md).
 */
export function ExperienceEntry({ garmentId, href, children }: { garmentId: string; href: string; children: string }) {
  const g = garmentById(garmentId)
  const r = useReveal(g ?? { id: garmentId, revealAt: null })
  if (!g || r.state !== 'revealed') return null
  return (
    <div className={styles.entry} data-enter>
      <Link href={href} prefetch={false} className={styles.link}>
        {children} <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}
