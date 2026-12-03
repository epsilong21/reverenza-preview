import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { EditorialGarment } from './EditorialGarment'
import { EditorialThresholdV71 } from './EditorialThresholdV71'
import { COLLECTION } from './editorialSystem'
import { ReverenzaSequenceV70 } from './ReverenzaSequenceV70'

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Landing V7.1 — integración de las dos líneas.
 *
 * Acto I: la secuencia cinematográfica V7.0 (apertura + las ocho prendas en un único stage y un único
 * reloj de scroll), sin cambios. Acto II: el sistema editorial V6.5, una lámina por prenda, con el
 * estado de desbloqueo derivado de la fecha absoluta.
 *
 * Entre ambos, el umbral declara el cambio de registro: las dos pasadas presentan las mismas ocho
 * piezas, la primera como secuencia y la segunda como ficha.
 *
 * Route: /motion-lab/reverenza-v71/
 */
export function EditorialLandingV71() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        <ReverenzaSequenceV70 collectionAnchor="#coleccion-fichas" />

        <EditorialThresholdV71 />

        <section id="coleccion-fichas" aria-label="REVERENZA — Colección">
          {COLLECTION.map((g) => (
            <EditorialGarment key={g.id} garment={g} />
          ))}
        </section>
      </main>
      <Footer />
      <DevTools />
    </>
  )
}
