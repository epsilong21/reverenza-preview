import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudApertureV57 } from './CloudApertureV57'
import { EditorialCinemaV58 } from './EditorialCinemaV58'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V5.8 — coverFade timing fix.
 *
 * Fix: coverFade fades 0.005→0.040 (was 0.055→0.085).
 * Blake's front face is now revealed when the cover lifts,
 * before the flip starts at gProgress 0.40 (progress 0.044).
 *
 * Route: /motion-lab/reverenza-v58/
 */
export function EditorialLandingV58() {
  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Skip to collection
      </a>
      <FlowNav links={NAV_LINKS} />
      <main>
        {/* CloudAperture: stage z-index:2, OUTER_SVH=200svh (scroll range=100svh) */}
        <CloudApertureV57 collectionAnchor="#coleccion-fichas" />

        {/*
          margin-top: -100svh desplaza el Cinema 100svh hacia arriba.
          Con OUTER_SVH=200, el stage de Apertura abandona el viewport a X=100svh.
          El outer del Cinema (page offset = 200-100 = 100svh) entra en viewport a X=100svh.
          Resultado: transición instantánea y continua, sin gap de 100svh.
          z-index:1 en el stage del Cinema (declarado en el CSS module) garantiza
          que Apertura (z-index:2) quede encima durante el milisegundo de overlap.
        */}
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
