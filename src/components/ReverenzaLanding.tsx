import { Fragment } from 'react'
import { Agenda } from '@/components/Agenda'
import { Collection } from '@/components/Collection'
import { CollectionInfo } from '@/components/CollectionInfo'
import { ComplementsStrip } from '@/components/ComplementsStrip'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import type { NavLink } from '@/components/Nav'
import { PresentationCredits } from '@/components/PresentationCredits'
import { RoomNav } from '@/components/RoomNav'
import { CrucifixionEntry } from '@/components/motion-lab/flow/CrucifixionEntry'
import { FlowAnchor } from '@/components/motion-lab/flow/FlowAnchor'
import { FlowCredits } from '@/components/motion-lab/flow/FlowCredits'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { HeadOfChristEntry } from '@/components/motion-lab/flow/HeadOfChristEntry'
import { ReverenzaFlow } from '@/components/motion-lab/flow/ReverenzaFlow'
import { MotionEnter } from '@/components/MotionEnter'
import { officialGarments } from '@/data/garments'
import { IS_PRESENTATION } from '@/lib/mode'

/** Presentación: la agenda de desbloqueos no existe; se añaden Complementos y Créditos. Programado: los enlaces del flujo original. */
const LINKS: readonly NavLink[] = IS_PRESENTATION
  ? [
      { href: '#coleccion', label: 'Colección' },
      { href: '#prenda-blake-ancient', label: 'Prendas' },
      { href: '#complementos', label: 'Complementos' },
      { href: '#creditos', label: 'Créditos' },
    ]
  : [
      { href: '#coleccion', label: 'Colección' },
      { href: '#prenda-blake-ancient', label: 'Prendas' },
      { href: '#proximas', label: 'Próximas' },
    ]

/**
 * Landing completa de REVERENZA: Acto I (apertura pictórica) + Acto II (umbral) en <ReverenzaFlow/>, y Acto III = catálogo y prendas.
 * Una sola composición para dos modos (src/lib/mode.ts):
 *  - presentation: ocho prendas reveladas, sin agenda ni contadores; entradas a Crucifixion y Head of Christ; complementos, información y créditos.
 *  - scheduled: el comportamiento por fechas original (Agenda y créditos de la apertura).
 * La usan `/` (modo presentación) y `/motion-lab/reverenza-flow`.
 */
export function ReverenzaLanding() {
  return (
    <>
      <a className="skip-link" href="#coleccion">
        Saltar al contenido
      </a>
      <FlowAnchor />
      {IS_PRESENTATION && <MotionEnter />}
      <FlowNav links={LINKS} />
      <main>
        <ReverenzaFlow />
        <Collection variant="flow" />
        {officialGarments.map((g) => (
          <Fragment key={g.id}>
            <GarmentRoom garment={g} />
            {g.id === 'crucifixion' && <CrucifixionEntry />}
            {g.id === 'head-of-christ' && <HeadOfChristEntry />}
            {IS_PRESENTATION && <RoomNav garmentId={g.id} />}
          </Fragment>
        ))}
        {IS_PRESENTATION ? (
          <>
            <ComplementsStrip />
            <CollectionInfo />
          </>
        ) : (
          <Agenda />
        )}
      </main>
      {IS_PRESENTATION ? <PresentationCredits /> : <FlowCredits />}
      <Footer />
      <DevTools />
    </>
  )
}
