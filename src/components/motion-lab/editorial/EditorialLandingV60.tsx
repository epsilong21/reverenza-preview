import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudApertureV60 } from './CloudApertureV60'
import { EditorialCinemaV58 } from './EditorialCinemaV58'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V6.0 — apertura renacentista definitiva.
 *
 * CloudApertureV60: una sola imagen pictórica continua (sky-a.webp).
 * Sin nubes recortadas, sin óvalos. Zoom sutil 1.00→1.025 durante el scroll.
 * Primer fotograma visualmente terminado desde el instante inicial.
 *
 * EditorialCinemaV58: coverFade revela frontal de Blake (fix V5.8).
 *
 * Route: /motion-lab/reverenza-v60/
 */
export function EditorialLandingV60() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        <CloudApertureV60 collectionAnchor="#coleccion-fichas" />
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
