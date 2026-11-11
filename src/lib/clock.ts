'use client'
/**
 * Reloj compartido: UN solo intervalo para toda la página (alineado al segundo, en pausa con la
 * pestaña oculta) + overrides de desarrollo. Los componentes se suscriben vía useSyncExternalStore.
 *
 * ⚠ Usa la hora del dispositivo: no protege el contenido (ver docs/limitaciones-desbloqueo.md).
 */
import { useSyncExternalStore } from 'react'

export interface ClockSnapshot {
  now: number
  /** Overrides de desarrollo: id → instante absoluto de revelación. null/ausente = sin override. */
  overrides: Readonly<Record<string, number | null>>
}

const BUILD_TIME = Date.parse(process.env.NEXT_PUBLIC_BUILD_TIME ?? '') || 0
const SERVER_SNAPSHOT: ClockSnapshot = { now: BUILD_TIME, overrides: {} }

let snapshot: ClockSnapshot = { now: typeof window === 'undefined' ? BUILD_TIME : Date.now(), overrides: {} }
const listeners = new Set<() => void>()
let timer: number | undefined

function emit(next: Partial<ClockSnapshot>) {
  snapshot = { ...snapshot, ...next }
  listeners.forEach((l) => l())
}

function schedule() {
  window.clearTimeout(timer)
  if (document.hidden || listeners.size === 0) return
  timer = window.setTimeout(() => {
    emit({ now: Date.now() })
    schedule()
  }, 1000 - (Date.now() % 1000) + 5)
}

function onVisibility() {
  if (!document.hidden) emit({ now: Date.now() })
  schedule()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', onVisibility)
    snapshot = { ...snapshot, now: Date.now() }
  }
  schedule()
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }
}

export function useClock(): ClockSnapshot {
  return useSyncExternalStore(subscribe, () => snapshot, () => SERVER_SNAPSHOT)
}

/** Solo desarrollo (DevPanel). Fija una fecha de revelación temporal para un producto. */
export function setDevOverride(id: string, revealAtMs: number | null | undefined) {
  const overrides = { ...snapshot.overrides }
  if (revealAtMs === undefined) delete overrides[id]
  else overrides[id] = revealAtMs
  emit({ overrides, now: Date.now() })
}
