'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Garment } from '@/data/garments'
import { IS_PRESENTATION } from '@/lib/mode'
import { useReveal } from '@/lib/useReveal'
import { GarmentSheet } from './GarmentSheet'
import { GarmentPending } from './GarmentPending'
import { Plate } from './Plate'
import { RevealedRoom } from './RevealedRoom'
import { SealedRoom } from './SealedRoom'

/**
 * Punto único de presentación de una prenda: calcula el estado (derivado de la fecha), detecta el paso
 * en vivo sellada → revelada y elige la presentación:
 *  - `presentation.plate` definido → LÁMINA (dirección V2, un solo componente para ambos estados).
 *  - si no, en modo presentación → GarmentSheet (ficha editorial sencilla).
 *  - si no → salas V1 (RevealedRoom / SealedRoom).
 */
export function GarmentRoom({ garment }: { garment: Garment }) {
  const reveal = useReveal(garment)
  const revealed = reveal.state === 'revealed'
  const was = useRef(revealed)
  const [liveUnlock, setLiveUnlock] = useState(false)

  useEffect(() => {
    // performance.now() > 3 s: solo es desbloqueo EN VIVO si ocurre con la página ya abierta (no al cargar).
    if (revealed && !was.current && performance.now() > 3000) setLiveUnlock(true)
    was.current = revealed
  }, [revealed])

  const done = useCallback(() => setLiveUnlock(false), [])

  if (garment.imagesPending) return <GarmentPending garment={garment} />

  if (garment.presentation.plate) {
    return <Plate garment={garment} plate={garment.presentation.plate} reveal={reveal} liveUnlock={liveUnlock} onUnlockDone={done} />
  }
  // Modo presentación: las 8 están reveladas; las que aún no tienen lámina usan la ficha sencilla (sin sticky ni scrub).
  if (IS_PRESENTATION) return <GarmentSheet garment={garment} />
  return revealed ? <RevealedRoom garment={garment} liveUnlock={liveUnlock} onUnlockDone={done} /> : <SealedRoom garment={garment} reveal={reveal} />
}
