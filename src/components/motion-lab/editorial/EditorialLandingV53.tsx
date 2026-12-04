import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudAperture } from './CloudAperture'
import { EditorialCinema } from './EditorialCinema'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V53: cloud aperture as cinematic threshold → 8 garment
 * chapters (no hero repeat — CloudAperture is the opening) → collection fichas.
 *
 * CloudAperture (240svh) ends at Blake Ancient's #d8c9a4 background, which is
 * also EditorialCinema's first garment background — zero visual cut.
 *
 * Route: /motion-lab/reverenza-v53/
 */
export function EditorialLandingV53() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      {/* FlowNav: starts dark (over cloud aperture, dark opening) */}
      <FlowNav links={NAV_LINKS} />
      <main>
        {/* Part I — Cloud aperture: atmospheric threshold, reveals REVERENZA title */}
        <CloudAperture collectionAnchor="#coleccion-fichas" />

        {/* Part II — Garment cinema: 8 chapters, skipHero so no duplicate title */}
        <EditorialCinema collectionAnchor="#coleccion-fichas" skipHero />

        {/* Tone-flip sentinel: FlowNav switches to light mode from here onwards */}
        <div data-tone-flip aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />

        {/* Part III — Collection fichas: individual garment presentations */}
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
