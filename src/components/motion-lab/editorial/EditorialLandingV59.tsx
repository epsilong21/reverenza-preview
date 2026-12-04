import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudApertureV59 } from './CloudApertureV59'
import { EditorialCinemaV58 } from './EditorialCinemaV58'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V5.9 — primer fotograma limpio.
 *
 * Fix: CloudApertureV59 arranca con fondo #d8c9a4 desde el frame 0.
 * Los óvalos translúcidos de V5.8 se eliminan porque las nubes se integran
 * sobre fondo cálido en lugar de sobre el oscuro #3d2a14.
 *
 * Mantiene: coverFade V58 (revela frontal de Blake), transición sin corte.
 * Route: /motion-lab/reverenza-v59/
 */
export function EditorialLandingV59() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        <CloudApertureV59 collectionAnchor="#coleccion-fichas" />
        <div style={{ marginTop: '-100svh' }}>
          <EditorialCinemaV58 collectionAnchor="#coleccion-fichas" />
        </div>

        <div data-tone-flip aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />

        <section id="coleccion-fichas" aria-label="REVERENZA — Collection">
          {MAIN_GARMENTS.map((g) => (
            <Fragment key={g.id}>
              <GarmentRoom garment={g} />
            </Fragment>
          ))}
        </section>
      </main>
      <Footer />
      <DevTools />
    </>
  )
}
