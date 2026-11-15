import { Agenda } from '@/components/Agenda'
import { Collection } from '@/components/Collection'
import { Installation } from '@/components/Installation'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { Hero } from '@/components/Hero'
import { ReverenzaLanding } from '@/components/ReverenzaLanding'
import { Nav } from '@/components/Nav'
import { garments } from '@/data/garments'
import { IS_PRESENTATION } from '@/lib/mode'

/** Modo presentación: `/` es la landing completa de REVERENZA (apertura + catálogo de ocho prendas). Modo programado: la landing V2.5 original. */
export default function Home() {
  if (IS_PRESENTATION) return <ReverenzaLanding />
  return (
    <>
      <a className="skip-link" href="#coleccion">
        Saltar al contenido
      </a>
      <Nav />
      <main>
        <Hero />
        <Collection />
        {garments.map((g) => (
          <GarmentRoom key={g.id} garment={g} />
        ))}
        <Agenda />
        <Installation />
      </main>
      <Footer />
      <DevTools />
    </>
  )
}
