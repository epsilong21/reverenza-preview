'use client'
import { useEffect, useRef, useState } from 'react'
import type { Garment } from '@/data/garments'
import { useReveal } from '@/lib/useReveal'
import { EditorialPlate } from './EditorialPlate'
import { EditorialSealed } from './EditorialSealed'

/**
 * Punto único de presentación editorial de una prenda: deriva el estado de la fecha absoluta, detecta el
 * paso sellada → revelada con la página abierta y elige la lámina. Misma lógica que `GarmentRoom`, pero
 * acotada a la ruta editorial (no toca las salas V1 ni los timelines cinematográficos).
 */
export function EditorialGarment({ garment }: { garment: Garment }) {
  const reveal = useReveal(garment)
  const revealed = reveal.state === 'revealed'
  const was = useRef(revealed)
  const [liveUnlock, setLiveUnlock] = useState(false)

  useEffect(() => {
    const wasRevealed = was.current
    was.current = revealed
    // Solo es desbloqueo EN VIVO si ocurre con la página ya abierta, no al cargar.
    if (revealed && !wasRevealed && performance.now() > 3000) {
      setLiveUnlock(true)
      const t = setTimeout(() => setLiveUnlock(false), 2600)
      return () => clearTimeout(t)
    }
  }, [revealed])

  if (garment.imagesPending) return null
  return revealed ? (
    <EditorialPlate garment={garment} unlocked={liveUnlock} />
  ) : (
    <EditorialSealed garment={garment} reveal={reveal} />
  )
}
