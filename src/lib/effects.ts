import type { RevealEffect } from '@/data/garments'

/**
 * Efectos de apertura de cada sala (clip-path interpolable). Cada prenda elige uno en
 * `presentation.effect`: la arquitectura es única, la variación vive en los datos.
 * Los pares from/to tienen el mismo nº de vértices/forma para poder animarse.
 */
export const REVEAL_CLIP: Record<RevealEffect, { from: string; to: string; ease: string }> = {
  /** Rendija horizontal que se abre (obturador). */
  aperture: { from: 'inset(47% 0% 47% 0%)', to: 'inset(0% 0% 0% 0%)', ease: 'power3.inOut' },
  /** Rendija vertical (telón que se abre desde el centro). */
  curtain: { from: 'inset(0% 47% 0% 47%)', to: 'inset(0% 0% 0% 0%)', ease: 'power3.inOut' },
  /** Iris circular. */
  iris: { from: 'circle(0% at 50% 52%)', to: 'circle(80% at 50% 52%)', ease: 'power2.inOut' },
  /** Barrido diagonal. */
  diagonal: {
    from: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)',
    to: 'polygon(0% 0%, 140% 0%, 100% 100%, 0% 100%)',
    ease: 'power2.inOut',
  },
}
