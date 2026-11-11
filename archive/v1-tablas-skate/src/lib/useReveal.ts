'use client'
import { useClock } from './clock'
import { resolveReveal, type RevealInfo } from './reveal'
import type { Product } from '@/data/products'

export interface ProductReveal extends RevealInfo {
  revealAtMs: number | null
  now: number
}

export function revealAtMsOf(product: Product, overrides: Readonly<Record<string, number | null>>): number | null {
  if (product.id in overrides) return overrides[product.id]
  return product.revealAt ? Date.parse(product.revealAt) : null
}

/** Estado de revelación de un producto, reactivo al reloj compartido. */
export function useReveal(product: Product): ProductReveal {
  const { now, overrides } = useClock()
  const revealAtMs = revealAtMsOf(product, overrides)
  return { ...resolveReveal(revealAtMs, now), revealAtMs, now }
}

/** Estados de todos los productos (para contadores globales). */
export function useAllReveals(list: Product[]): Record<string, ProductReveal> {
  const { now, overrides } = useClock()
  const out: Record<string, ProductReveal> = {}
  for (const p of list) {
    const revealAtMs = revealAtMsOf(p, overrides)
    out[p.id] = { ...resolveReveal(revealAtMs, now), revealAtMs, now }
  }
  return out
}
