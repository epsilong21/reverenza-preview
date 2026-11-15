import type { Metadata } from 'next'
import { Fragment } from 'react'
import { Agenda } from '@/components/Agenda'
import { Collection } from '@/components/Collection'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import type { NavLink } from '@/components/Nav'
import { CrucifixionEntry } from '@/components/motion-lab/flow/CrucifixionEntry'
import { FlowAnchor } from '@/components/motion-lab/flow/FlowAnchor'
import { FlowNav } from '@/components/motion-lab/flow/FlowNav'
import { HeadOfChristEntry } from '@/components/motion-lab/flow/HeadOfChristEntry'
import { FlowCredits } from '@/components/motion-lab/flow/FlowCredits'
import { ReverenzaFlow } from '@/components/motion-lab/flow/ReverenzaFlow'
import { garments } from '@/data/garments'

export const metadata: Metadata = {
  title: 'REVERENZA — flujo completo (experimento)',
  description: 'Apertura pictórica V1.2 enlazada con el catálogo real de ocho prendas. Experimento: no forma parte de la landing publicada.',
  robots: { index: false, follow: false },
}

/** La Nav de la landing sin «Complementos»: esta ruta no incluye la instalación de tablas (ya aparecen al final de la apertura). */
const LINKS: readonly NavLink[] = [
  { href: '#coleccion', label: 'Colección' },
  { href: '#prenda-blake-ancient', label: 'Prendas' },
  { href: '#proximas', label: 'Próximas' },
]

/**
 * Landing completa, experimental. Acto I (apertura pictórica) + Acto II (umbral) en <ReverenzaFlow/>;
 * Acto III = los componentes REALES de la landing V2.5 (Collection, GarmentRoom ×8, Agenda, Footer), sin copiarlos ni modificarlos.
 */
export default function Page() {
  return (
    <>
      <a className="skip-link" href="#coleccion">
        Saltar al contenido
      </a>
      <FlowAnchor />
      <FlowNav links={LINKS} />
      <main>
        <ReverenzaFlow />
        <Collection variant="flow" />
        {garments.map((g) => (
          <Fragment key={g.id}>
          <GarmentRoom garment={g} />
          {g.id === 'crucifixion' && <CrucifixionEntry />}
          {g.id === 'head-of-christ' && <HeadOfChristEntry />}
        </Fragment>
        ))}
        <Agenda />
      </main>
      <FlowCredits />
      <Footer />
      <DevTools />
    </>
  )
}
