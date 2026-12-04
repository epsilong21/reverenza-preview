import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudApertureV56 } from './CloudApertureV56'
import { EditorialCinemaV56 } from './EditorialCinemaV56'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V5.6 — cloud motion + ficha fixes
 *
 * Key corrections over V5.5:
 * - CloudApertureV56: no oscillation, controlled scales, no rotation, warmer initial bg
 * - EditorialCinemaV56: no black gap after clouds, wider fades, art mask, deeper floor
 * - GarmentSheet: removed fabric name, fixed 01/08 counter
 *
 * Route: /motion-lab/reverenza-v56/
 */
export function EditorialLandingV56() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        <CloudApertureV56 collectionAnchor="#coleccion-fichas" />
        <EditorialCinemaV56 collectionAnchor="#coleccion-fichas" />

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
