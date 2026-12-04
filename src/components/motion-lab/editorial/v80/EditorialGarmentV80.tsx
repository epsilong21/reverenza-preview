'use client'
import { useEffect, useState } from 'react'
import type { PlatePayload, SealedPayload } from '@/lib/editorialPayload'
import { EditorialPlateV72 } from '../v72/EditorialPlateV72'
import { EditorialSealedV80 } from './EditorialSealedV80'
import { UNLOCK_KEY } from '../v72/useReleaseWatch'

export type EditorialUnit =
  | { released: true; plate: PlatePayload }
  | { released: false; slot: SealedPayload }

/**
 * Punto único de presentación V8.0: lámina revelada (igual que V7.2) o hueco sellado V8.0.
 * No toca ninguna lógica de fecha: la decisión viene resuelta del build.
 */
export function EditorialGarmentV80({ unit }: { unit: EditorialUnit }) {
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
    : <EditorialSealedV80 slot={unit.slot} />
}
