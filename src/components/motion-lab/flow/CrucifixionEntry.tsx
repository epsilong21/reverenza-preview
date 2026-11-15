'use client'
import { ExperienceEntry } from './ExperienceEntry'

/** Entrada a Crucifixion bajo su sala. Cliente a propósito: ni el nombre ni la ruta viajan en el HTML/RSC de la página mientras esté sellada. */
export function CrucifixionEntry() {
  return (
    <ExperienceEntry garmentId="crucifixion" href="/motion-lab/crucifixion">
      Entrar en la experiencia de Crucifixion
    </ExperienceEntry>
  )
}
