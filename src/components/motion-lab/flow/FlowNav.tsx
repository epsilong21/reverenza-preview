'use client'
import { useEffect, useState } from 'react'
import { Nav, type NavLink } from '../../Nav'

/**
 * Nav contextual del flujo experimental. Sobre la pintura (apertura + arranque del umbral) lleva texto hueso con sombra suave;
 * en cuanto el fondo bajo la barra es papel (centinela [data-tone-flip] del umbral) pasa a tinta con banda de papel, de modo que
 * el titular monumental del catálogo y las prendas nunca se solapan con los enlaces. No toca la Nav de la landing V2.5.
 */
export function FlowNav({ links }: { links: readonly NavLink[] }) {
  const [tone, setTone] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    let raf = 0
    const flip = document.querySelector('[data-tone-flip]')
    if (!flip) return
    const update = () => {
      raf = 0
      const next = flip.getBoundingClientRect().top < 40 ? 'light' : 'dark'
      setTone((t) => (t === next ? t : next))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <Nav links={links} tone={tone} />
}
