'use client'
import { useClock } from './clock'
import { REVERENZA_MODE } from './mode'
import { resolveRevealInMode, type RevealInfo } from './reveal'

/** Cualquier cosa revelable en el tiempo: prendas hoy, otras colecciones mañana. */
export interface Revealable {
  id: string
  revealAt: string | null
}

export interface ItemReveal extends RevealInfo {
  revealAtMs: number | null
  now: number
}

export function revealAtMsOf(item: Revealable, overrides: Readonly<Record<string, number | null>>): number | null {
  if (item.id in overrides) return overrides[item.id]
  return item.revealAt ? Date.parse(item.revealAt) : null
}

/** Estado de revelación de un elemento, reactivo al reloj compartido. */
export function useReveal(item: Revealable): ItemReveal {
  const { now, overrides } = useClock()
  const revealAtMs = revealAtMsOf(item, overrides)
  return { ...resolveRevealInMode(revealAtMs, now, REVERENZA_MODE), revealAtMs, now }
}

/** Estados de todos los elementos (contadores globales, índice, agenda). */
export function useAllReveals(list: readonly Revealable[]): Record<string, ItemReveal> {
  const { now, overrides } = useClock()
  const out: Record<string, ItemReveal> = {}
  for (const p of list) {
    const revealAtMs = revealAtMsOf(p, overrides)
    out[p.id] = { ...resolveRevealInMode(revealAtMs, now, REVERENZA_MODE), revealAtMs, now }
  }
  return out
}
