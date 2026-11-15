'use client'
import { ExperienceEntry } from './ExperienceEntry'

/** Entrada a Head of Christ bajo su sala (tercera prenda). Cliente a propósito: ni el nombre ni la ruta viajan en el HTML/RSC de la página mientras esté sellada. */
export function HeadOfChristEntry() {
  return (
    <ExperienceEntry garmentId="head-of-christ" href="/motion-lab/head-of-christ">
      Entrar en la experiencia de Head of Christ
    </ExperienceEntry>
  )
}
