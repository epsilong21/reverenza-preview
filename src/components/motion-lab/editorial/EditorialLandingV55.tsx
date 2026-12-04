import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudAperture } from './CloudAperture'
import { EditorialCinemaV55 } from './EditorialCinemaV55'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V5.5 — "THE LIVING FRESCO"
 * Cloud aperture → 8 garment chapters (200svh each, 3D scroll-driven flip)
 * → editorial closing scene → collection fichas.
 *
 * Key improvements over V5.4:
 * - CSS 3D card flip driven by scroll (rotateY 0°→180° over ~50svh per garment)
 * - Layered atmospheric depth: directional light + floor gradient + side vignettes
 * - Art overlay parallax (vertical shift as you scroll through each chapter)
 * - Ground shadow below each garment (anchors product in scene)
 * - Phase-aware UI (scroll hints change per front/flip/back state)
 * - Mobile retains atmospheric gradients and art overlay at reduced scale
 *
 * Route: /motion-lab/reverenza-v55/
 */
export function EditorialLandingV55() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        {/* Part I — Cloud aperture (cinematic threshold, unchanged from V5.3+) */}
        <CloudAperture collectionAnchor="#coleccion-fichas" />

        {/* Part II — Garment cinema V5.5: 1800svh, 8 chapters × 200svh, closing 200svh */}
        <EditorialCinemaV55 collectionAnchor="#coleccion-fichas" />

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
