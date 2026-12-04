import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudAperture } from './CloudAperture'
import { EditorialCinemaV54 } from './EditorialCinemaV54'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V54: artistic refinement of V53.
 * Cloud aperture → 8 garment chapters (200svh each, scroll-driven front/back)
 * → editorial closing scene → collection fichas.
 *
 * Key improvements over V53:
 * - Garment as absolute protagonist (much larger image, full-stage layout)
 * - Scroll-driven front/back phase (no click-to-flip button)
 * - Varied compositions per garment layout (center/left/right)
 * - Art overlay more prominent (opacity 0.18-0.22 vs 0.08 in V53)
 * - Editorial closing scene after Mesh Negra
 *
 * Route: /motion-lab/reverenza-v54/
 */
export function EditorialLandingV54() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        {/* Part I — Cloud aperture (same as V53) */}
        <CloudAperture collectionAnchor="#coleccion-fichas" />

        {/* Part II — Garment cinema V54: 1700svh, 8 chapters, closing scene */}
        <EditorialCinemaV54 collectionAnchor="#coleccion-fichas" />

        {/* Tone-flip: FlowNav switches to light mode from here */}
        <div data-tone-flip aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />

        {/* Part III — Collection fichas */}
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
