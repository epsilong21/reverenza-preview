import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { EditorialCinema } from './EditorialCinema'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V52: cinematic scroll opener (hero + 8 garment chapters) →
 * collection fichas (the existing GarmentRoom presentations per garment).
 * Route: /motion-lab/reverenza-v52/
 */
export function EditorialLanding() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      {/* FlowNav: dark while over the cinema (dark backgrounds), light once past tone-flip sentinel */}
      <FlowNav links={NAV_LINKS} />
      <main>
        {/* Part I — Cinematic scroll experience: hero + 8 chapters */}
        <EditorialCinema collectionAnchor="#coleccion-fichas" />

        {/* Tone-flip sentinel: FlowNav switches to light mode from here onwards */}
        <div data-tone-flip aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />

        {/* Part II — Collection fichas: individual garment presentations */}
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
