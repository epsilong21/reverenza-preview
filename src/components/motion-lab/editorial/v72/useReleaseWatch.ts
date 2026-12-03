'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Vigilancia del despliegue (V7.2).
 *
 * Con export estático, el cliente NO puede desbloquear una prenda por su cuenta: los archivos de la
 * pieza ni siquiera están en el servidor hasta que se publica el build de su fecha. Por eso el reloj del
 * navegador no decide nada; solo sirve para saber cuándo preguntar.
 *
 * Cuando la cuenta de un hueco llega a cero, este hook consulta el manifiesto del despliegue
 * (`release.json`, reescrito en cada publicación). Si la pieza ya figura como publicada, recarga una
 * sola vez para traer la versión que sí la contiene. Si todavía no, vuelve a preguntar más tarde: la
 * página se queda como está, sin inventar un desbloqueo que no existe.
 */

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const MANIFEST = `${BP}/release.json`
const FIRST_DELAY = 4_000
const RETRY_DELAY = 45_000

export const UNLOCK_KEY = 'reverenza:just-unlocked'

interface Manifest {
  builtAt: string
  releasedOrders: number[]
}

export function useReleaseWatch(order: number, due: boolean): 'idle' | 'waiting' {
  const [state, setState] = useState<'idle' | 'waiting'>('idle')
  const reloaded = useRef(false)

  useEffect(() => {
    if (!due || reloaded.current) return
    setState('waiting')

    let timer: ReturnType<typeof setTimeout>
    let cancelled = false

    const ask = async () => {
      if (cancelled || document.visibilityState === 'hidden') {
        timer = setTimeout(ask, RETRY_DELAY)
        return
      }
      try {
        const res = await fetch(`${MANIFEST}?t=${Date.now()}`, { cache: 'no-store' })
        if (res.ok) {
          const m = (await res.json()) as Manifest
          if (m.releasedOrders?.includes(order)) {
            reloaded.current = true
            // Deja constancia para que la lámina represente el desbloqueo al volver a cargar.
            try { sessionStorage.setItem(UNLOCK_KEY, String(order)) } catch { /* modo privado */ }
            location.reload()
            return
          }
        }
      } catch {
        // Sin red o sin manifiesto: se reintenta; nunca se simula la revelación.
      }
      if (!cancelled) timer = setTimeout(ask, RETRY_DELAY)
    }

    timer = setTimeout(ask, FIRST_DELAY)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [due, order])

  return state
}
