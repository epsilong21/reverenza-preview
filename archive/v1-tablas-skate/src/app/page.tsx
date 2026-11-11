import { DevTools } from '@/components/DevTools'
import { DropIntro } from '@/components/DropIntro'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { Nav } from '@/components/Nav'
import { Room } from '@/components/Room'
import { Upcoming } from '@/components/Upcoming'
import { products } from '@/data/products'

export default function Home() {
  const [first, ...rest] = products
  return (
    <>
      <a className="skip-link" href="#drop">
        Saltar al contenido
      </a>
      <Nav />
      <main>
        <Hero />
        <DropIntro />
        <Room product={first} />
        <Upcoming items={rest} firstNumber={2} />
      </main>
      <Footer />
      <DevTools />
    </>
  )
}
