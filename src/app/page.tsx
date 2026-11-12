import { Agenda } from '@/components/Agenda'
import { Collection } from '@/components/Collection'
import { Installation } from '@/components/Installation'
import { DevTools } from '@/components/DevTools'
import { Footer } from '@/components/Footer'
import { GarmentRoom } from '@/components/GarmentRoom'
import { Hero } from '@/components/Hero'
import { Nav } from '@/components/Nav'
import { garments } from '@/data/garments'

export default function Home() {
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
