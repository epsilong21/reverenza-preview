import { Footer } from '@/components/Footer'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { platePayload, sealedTotal, type SealedPayload } from '@/lib/editorialPayload'
import { REVERENZA_MODE } from '@/lib/mode'
import { cinemaUnits, releaseNow, SEALED_THEME } from '@/lib/release'
import { garmentById } from '@/data/garments'
import { EditorialGarmentV72, type EditorialUnit } from './EditorialGarmentV72'
import { EditorialThresholdV72 } from './EditorialThresholdV72'
import { ReverenzaSequenceV72 } from './ReverenzaSequenceV72'

/**
 * Landing V7.2 — COMPONENTE DE SERVIDOR.
 *
 * Aquí, y solo aquí, se abre el catálogo completo. La compuerta (`src/lib/release.ts`) decide con el
 * reloj del BUILD qué prendas están autorizadas y construye la forma pública: las publicadas viajan con
 * su ficha; las que no, como huecos numerados sin nombre, imagen, tela ni tono. Los componentes cliente
 * de esta ruta solo reciben ese resultado, de modo que el HTML y el JS que llegan al navegador no
 * contienen nada de una pieza sin publicar.
 *
 * La experiencia es la de V7.1: apertura cinematográfica, umbral y una lámina por prenda.
 *
 * Route: /motion-lab/reverenza-v72/
 */
export function EditorialLandingV72() {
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
  // El ancla de la primera prenda depende de si está publicada (id real) o sellada (ordinal opaco).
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
            <EditorialGarmentV72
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
