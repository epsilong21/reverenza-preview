import { Footer } from '@/components/Footer'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { platePayload, sealedTotal, type SealedPayload } from '@/lib/editorialPayload'
import { REVERENZA_MODE } from '@/lib/mode'
import { cinemaUnits, releaseNow, SEALED_THEME } from '@/lib/release'
import { garmentById } from '@/data/garments'
import { EditorialGarmentV80, type EditorialUnit } from './EditorialGarmentV80'
import { EditorialThresholdV72 } from '../v72/EditorialThresholdV72'
import { ReverenzaSequenceV72 } from '../v72/ReverenzaSequenceV72'

/**
 * Landing V8.0 "The Unrevealed".
 *
 * Idéntica a V7.3 en arquitectura (misma compuerta de lanzamiento, mismo reloj de build,
 * misma secuencia cinematográfica), excepto la presentación de los huecos sellados:
 * `EditorialSealedV80` reemplaza a `EditorialSealedV72` sin tocar `release.ts` ni los
 * timelines de la apertura.
 *
 * Route: /motion-lab/reverenza-v80/
 */
export function EditorialLandingV80() {
  const now = releaseNow()
  const units = cinemaUnits(now, REVERENZA_MODE)
  const total = sealedTotal()

  const editorial: EditorialUnit[] = units.map((u) => {
    if (u.released) {
      const g = garmentById(u.id)
      if (!g) throw new Error(`release: prenda publicada desconocida "${u.id}"`)
      return { released: true, plate: platePayload(g) }
    }
    const slot: SealedPayload = {
      slot: u.slot,
      ordinal: u.ordinal,
      total,
      numeral: u.numeral,
      teaser: u.teaser,
      order: u.order,
      revealAtMs: u.revealAtMs,
    }
    return { released: false, slot }
  })

  const first = units[0]
  const paper = first.released ? first.theme.bg : SEALED_THEME.bg
  const navLinks = [
    { href: '#coleccion-fichas', label: 'Colección' },
    { href: first.released ? `#prenda-${first.id}` : `#prenda-${first.ordinal}`, label: 'Prendas' },
  ]

  return (
    <>
      <a className="skip-link" href="#coleccion-fichas">
        Saltar a la colección
      </a>
      <FlowNav links={navLinks} />
      <main>
        <ReverenzaSequenceV72 units={units} collectionAnchor="#coleccion-fichas" />

        <EditorialThresholdV72
          numerals={units.map((u) => u.numeral)}
          total={units.length}
          paper={paper}
        />

        <section id="coleccion-fichas" aria-label="REVERENZA — Colección">
          {editorial.map((u) => (
            <EditorialGarmentV80
              key={u.released ? u.plate.id : u.slot.slot}
              unit={u}
            />
          ))}
        </section>
      </main>
      <Footer />
    </>
  )
}
