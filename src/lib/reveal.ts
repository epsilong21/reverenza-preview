/**
 * Lógica ÚNICA de estados de revelación. Pura (sin React ni reloj propio) → testeable.
 *
 *  soon      → sin fecha confirmada (revealAt = null). "Próximamente".
 *  countdown → fecha futura. `intense` cuando quedan ≤ 48 h (horas:min:seg).
 *  revealed  → la fecha ya pasó.
 *
 * El estado se deriva SIEMPRE de una fecha absoluta: no hay nada que reiniciar al recargar.
 */
export type RevealState = 'soon' | 'countdown' | 'revealed'

export const INTENSE_WINDOW_MS = 48 * 60 * 60 * 1000

export interface RevealInfo {
  state: RevealState
  /** ms hasta la revelación (0 si ya revelado o sin fecha). */
  remainingMs: number
  /** ≤ 48 h: la cuenta gana intensidad. */
  intense: boolean
}

/** Modo de la landing (ver src/lib/mode.ts). `presentation` = todo revelado; `scheduled` = por fechas. */
export type ReverenzaMode = 'presentation' | 'scheduled'

export function resolveReveal(revealAtMs: number | null, now: number): RevealInfo {
  if (revealAtMs === null || Number.isNaN(revealAtMs)) {
    return { state: 'soon', remainingMs: 0, intense: false }
  }
  const remainingMs = revealAtMs - now
  if (remainingMs <= 0) return { state: 'revealed', remainingMs: 0, intense: false }
  return { state: 'countdown', remainingMs, intense: remainingMs <= INTENSE_WINDOW_MS }
}

/**
 * Estado según el MODO. `scheduled` = `resolveReveal` sin cambios. `presentation` = siempre `revealed`, sin tocar las fechas
 * (`revealAt` sigue en los datos y el reloj sigue existiendo: volver a `scheduled` es cambiar una variable de build).
 */
export function resolveRevealInMode(revealAtMs: number | null, now: number, mode: ReverenzaMode): RevealInfo {
  if (mode === 'presentation') return { state: 'revealed', remainingMs: 0, intense: false }
  return resolveReveal(revealAtMs, now)
}

export interface Remaining {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function splitRemaining(ms: number): Remaining {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

/** Texto comprensible para lectores de pantalla (cambia como máximo cada minuto). */
export function describeRemaining(ms: number): string {
  const { days, hours, minutes } = splitRemaining(ms)
  const parts: string[] = []
  if (days) parts.push(`${days} ${days === 1 ? 'día' : 'días'}`)
  if (hours) parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`)
  if (!days) parts.push(`${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`)
  return `Quedan ${parts.join(' y ')}`
}
