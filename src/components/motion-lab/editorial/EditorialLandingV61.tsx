import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudApertureV61 } from './CloudApertureV61'
import { EditorialCinemaV58 } from './EditorialCinemaV58'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V6.1 — fresco original REVERENZA.
 *
 * CloudApertureV61: imagen 16:9 con object-fit: cover (sin franjas laterales).
 * Zoom 1.0→1.025 + pan y:0→4% desciende hacia nubes doradas.
 * El tono cálido inferior del fresco se funde con #d8c9a4 de EditorialCinema.
 *
 * EditorialCinemaV58: coverFade revela Blake frontal (fix V5.8).
 *
 * Route: /motion-lab/reverenza-v61/
 */
export function EditorialLandingV61() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        <CloudApertureV61 collectionAnchor="#coleccion-fichas" />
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
