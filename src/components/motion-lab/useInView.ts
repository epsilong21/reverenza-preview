'use client'
import { useEffect, useState, type RefObject } from 'react'

/** true mientras el elemento intersecta el viewport: sirve para pausar el movimiento ambiental. */
export function useInView(ref: RefObject<Element | null>) {
  const [live, setLive] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return live
}
