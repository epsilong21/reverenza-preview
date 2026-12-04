import { Fragment } from 'react'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { garments } from '@/data/garments'
import { CloudApertureV57 } from './CloudApertureV57'
import { EditorialCinemaV57 } from './EditorialCinemaV57'

const MAIN_GARMENTS = garments.filter((g) => !g.imagesPending && g.order <= 8)

const NAV_LINKS = [
  { href: '#coleccion-fichas', label: 'Collection' },
  { href: '#prenda-blake-ancient', label: 'Garments' },
] as const

/**
 * Editorial landing V5.7 — cielo casi estático + unión apertura→Blake sin corte.
 *
 * P0 fixes:
 * - CloudApertureV57: nubes en composición CSS fija (sin GSAP de nubes), drift ambiental
 *   CSS ≤14 px, GSAP solo para bg warmth + título.
 * - margin-top: -100svh en el wrapper de EditorialCinema: el stage de Cinema (z-index:1)
 *   entra en viewport exactamente cuando el stage de Apertura (z-index:2, OUTER_SVH=200)
 *   lo abandona → transición invisible, sin corte negro ni vacío beige.
 *
 * Route: /motion-lab/reverenza-v57/
 */
export function EditorialLandingV57() {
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
          <EditorialCinemaV57 collectionAnchor="#coleccion-fichas" />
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
