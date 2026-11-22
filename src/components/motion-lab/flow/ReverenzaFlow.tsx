'use client'
import { garmentById, type Garment } from '@/data/garments'
import { useReveal } from '@/lib/useReveal'
import { Opening } from '../../Opening'
import { Threshold } from './Threshold'
import styles from './ReverenzaFlow.module.css'

const need = (id: string): Garment => {
  const g = garmentById(id)
  if (!g) throw new Error(`REVERENZA flow: falta la prenda «${id}» en garments.ts`)
  return g
}
const BLAKE = need('blake-ancient')
const CRUCI = need('crucifixion')

/**
 * Apertura de la landing: escena por actos (clic/teclado, sin scroll-scrub) + umbral hacia el catálogo.
 * V3: reemplaza el scrub de 900 svh de EditionsStudy por Opening (100 svh, navegación explícita).
 * El Acto III (catálogo + prendas) lo compone la página con los componentes de ReverenzaLanding.
 */
export function ReverenzaFlow() {
  const blake = useReveal(BLAKE)
  const cruci = useReveal(CRUCI)

  return (
    <div id="top" className={styles.flow}>
      <Opening
        cta={{ href: '#coleccion', label: 'Descubrir la colección' }}
        sealed={{
          ...(blake.state === 'revealed' ? {} : { blake: BLAKE.teaser }),
          ...(cruci.state === 'revealed' ? {} : { cruci: CRUCI.teaser }),
        }}
      />
      <Threshold />
    </div>
  )
}
