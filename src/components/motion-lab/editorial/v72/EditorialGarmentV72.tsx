'use client'
import { useEffect, useState } from 'react'
import type { PlatePayload, SealedPayload } from '@/lib/editorialPayload'
import { EditorialPlateV72 } from './EditorialPlateV72'
import { EditorialSealedV72 } from './EditorialSealedV72'
import { UNLOCK_KEY } from './useReleaseWatch'

export type EditorialUnit =
  | { released: true; plate: PlatePayload }
  | { released: false; slot: SealedPayload }

/**
 * Punto único de presentación editorial (V7.2).
 *
 * La decisión «lámina o hueco» ya viene tomada del build: aquí no se comprueba ninguna fecha para
 * decidir qué se enseña. Lo único que queda en el cliente es la coreografía de desbloqueo, que se
 * representa cuando la vigilancia del despliegue acaba de traer la pieza (ver `useReleaseWatch`).
 */
export function EditorialGarmentV72({ unit }: { unit: EditorialUnit }) {
  const [justUnlocked, setJustUnlocked] = useState(false)

  const order = unit.released ? unit.plate.ordinal : unit.slot.ordinal

  useEffect(() => {
    if (!unit.released) return
    let flag: string | null = null
    try { flag = sessionStorage.getItem(UNLOCK_KEY) } catch { /* modo privado */ }
    if (flag !== null && String(Number(order)) === flag) {
      try { sessionStorage.removeItem(UNLOCK_KEY) } catch { /* modo privado */ }
      setJustUnlocked(true) // eslint-disable-line react-hooks/set-state-in-effect
      const t = setTimeout(() => setJustUnlocked(false), 2600)
      return () => clearTimeout(t)
    }
  }, [unit.released, order])

  return unit.released
    ? <EditorialPlateV72 plate={unit.plate} unlocked={justUnlocked} />
    : <EditorialSealedV72 slot={unit.slot} />
}
