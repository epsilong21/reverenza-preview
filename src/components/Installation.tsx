'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { complements } from '@/data/complements'
import { getGsap } from '@/lib/gsap'
import styles from './Installation.module.css'

/** Mismo criterio que el resto de láminas: sin scrub con movimiento reducido, en pantallas bajas o estrechas. */
const SCRUB_QUERY = '(min-width: 900px) and (min-height: 561px) and (prefers-reduced-motion: no-preference)'
/** Punto del recorrido (0–1) en el que las cuatro tablas ya están reveladas y se puede explorar. */
const SETTLED = 0.66
const N = complements.length

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (p: number, a: number, b: number) => {
  const t = clamp01((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/**
 * MNFSTO — ART DEPT · OBJETOS DE CULTO (V2.4). Instalación de las 4 tablas de skate (material complementario).
 *
 * Escritorio (con movimiento): escenario fijo (sticky) con la sala oscura; el scroll gobierna cuatro estados:
 *   I Entrada (la luz abre la sala) → II Revelación (cada tabla emerge del fondo, a distinta profundidad)
 *   → III Exploración (clic / teclado: vista de cerca de cada tabla) → IV Salida (la luz se retira hasta el negro del cierre).
 * Móvil / movimiento reducido / pantallas bajas: composición estática propia (lista escalonada, sin sticky ni 3D).
 * El estado visual lo escribe GSAP como variables CSS (--p, --e, --x, --rvN) en un único elemento; todo lo demás es CSS.
 * Las tablas se muestran a ≤ su resolución nativa (~850–930 px de largo) y sin deformarse (solo rotación 90° en el muro).
 */
export function Installation() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const scrubbing = useRef(false)
  const [sel, setSel] = useState<number | null>(null)

  // ── Coreografía por scroll (escritorio con movimiento): escribe variables CSS en el escenario.
  useEffect(() => {
    const el = root.current
    const st = stage.current
    if (!el || !st) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add(SCRUB_QUERY, () => {
      scrubbing.current = true
      const proxy = { p: 0 }
      const write = () => {
        const p = proxy.p
        const set = (k: string, v: number) => st.style.setProperty(k, v.toFixed(4))
        set('--p', p)
        set('--e', smooth(p, 0, 0.16)) // I · la luz entra
        for (let i = 0; i < N; i++) set(`--rv${i}`, smooth(p, 0.12 + 0.1 * i, 0.36 + 0.1 * i)) // II · cada tabla emerge
        set('--hud', smooth(p, 0.46, 0.6)) // texto de apoyo y pistas
        set('--x', smooth(p, 0.84, 0.97)) // IV · salida
      }
      write()
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: write,
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      })
      return () => {
        scrubbing.current = false
        for (const k of ['--p', '--e', '--hud', '--x', ...Array.from({ length: N }, (_, i) => `--rv${i}`)]) st.style.removeProperty(k)
      }
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [])

  // ── Móvil / estático: las tablas se revelan al entrar en pantalla (solo CSS + un observador).
  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>('[data-deck]')
    if (!items?.length || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target) } }),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.15 },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [])

  // ── Exploración: <dialog> modal nativo (Esc, trampa de foco y fondo inerte gratis).
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (sel !== null && !d.open) {
      d.showModal()
      closeBtn.current?.focus({ preventScroll: true })
    }
    if (sel === null && d.open) d.close()
  }, [sel])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    // El modal cubre la página: la rueda no debe mover el escenario que hay debajo.
    const stop = (e: Event) => e.preventDefault()
    d.addEventListener('wheel', stop, { passive: false })
    return () => d.removeEventListener('wheel', stop)
  }, [])

  const open = useCallback((i: number) => {
    opener.current = document.activeElement as HTMLElement | null
    setSel(i)
  }, [])

  const onClosed = useCallback(() => {
    setSel(null)
    opener.current?.focus({ preventScroll: true })
  }, [])

  const step = useCallback((dir: 1 | -1) => setSel((s) => (s === null ? s : (s + dir + N) % N)), [])

  const onKey = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dlg.current) dlg.current?.close()
  }

  // Foco por teclado sobre una tabla aún sin revelar → lleva el scroll al punto de exploración.
  const onDeckFocus = () => {
    const el = root.current
    if (!scrubbing.current || !el) return
    const r = el.getBoundingClientRect()
    const total = el.offsetHeight - window.innerHeight
    const prog = -r.top / total
    if (prog < SETTLED - 0.02 || prog > 0.84) window.scrollTo({ top: window.scrollY + r.top + SETTLED * total, behavior: 'instant' as ScrollBehavior })
  }

  const cur = sel !== null ? complements[sel] : null

  return (
    <section id="complementos" ref={root} className={styles.room} aria-labelledby="obj-title">
      <div ref={stage} className={styles.stage}>
        {/* Sala: muro oscuro, haz de luz cenital y línea de suelo */}
        <div className={styles.wall} aria-hidden="true">
          <div className={styles.glow} />
          <div className={styles.beam} />
          <div className={styles.floor} />
          <div className={styles.horizon} />
        </div>

        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <span>03</span> Complementos · MNFSTO — ART DEPT
          </p>
          <h2 id="obj-title" className={styles.title}>
            Objetos <em>de culto</em>
          </h2>
          <p className={styles.lede}>
            Cuatro tablas de skate de la marca. Material complementario: su relación con REVERENZA está por confirmar.
          </p>
        </header>

        <ol className={styles.decks}>
          {complements.map((c, i) => (
            <li key={c.id} data-deck className={styles.deck} style={{ '--i': i, '--ar': c.image.height / c.image.width } as CSSProperties}>
              <button type="button" className={styles.deckBtn} onClick={() => open(i)} onFocus={onDeckFocus} aria-haspopup="dialog" aria-label={`Ver de cerca la tabla ${c.name}`}>
                <span className={styles.pool} aria-hidden="true" />
                <span className={styles.shadow} aria-hidden="true" />
                <span className={styles.face}>
                  <Image
                    src={c.image.src}
                    alt={`Tabla de skate ${c.name} — MNFSTO ART DEPT (imagen de prototipo)`}
                    width={c.image.width}
                    height={c.image.height}
                    sizes="(min-width: 900px) 700px, 92vw"
                    className={styles.img}
                    draggable={false}
                  />
                </span>
                <span className={styles.tag}>
                  <b>0{i + 1}</b> {c.name}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <p className={styles.hint} aria-hidden="true">
          Elige una tabla para verla de cerca
        </p>
        <p className={styles.proto}>Imágenes de prototipo · recursos provisionales · sin precio ni fecha</p>
        <div className={styles.veil} aria-hidden="true" />
      </div>

      <dialog ref={dlg} className={styles.dialog} aria-labelledby="obj-d-title" onClose={onClosed} onClick={onBackdrop} onKeyDown={onKey}>
        {cur && sel !== null && (
          <div className={styles.dBody}>
            <p className={styles.dKick}>
              0{sel + 1} / 0{N} · Tabla de skate · MNFSTO — ART DEPT
            </p>
            <div key={cur.id} className={styles.dBoard} style={{ aspectRatio: `${cur.image.width} / ${cur.image.height}` } as CSSProperties}>
              <Image
                src={cur.image.src}
                alt={`Tabla de skate ${cur.name} — MNFSTO ART DEPT (imagen de prototipo)`}
                width={cur.image.width}
                height={cur.image.height}
                sizes="(min-width: 900px) 880px, 92vw"
                className={styles.dImg}
                draggable={false}
              />
            </div>
            <div className={styles.dInfo}>
              <h3 id="obj-d-title" className={styles.dTitle}>
                {cur.name}
              </h3>
              <p className={styles.dPrinted}>«{cur.printed}»</p>
              <p className={styles.dDesc}>{cur.desc}</p>
              {cur.sameArtAs && (
                <a className={styles.dLink} href={`#prenda-${cur.sameArtAs.id}`} onClick={() => dlg.current?.close()}>
                  Misma obra que la {cur.sameArtAs.label} →
                </a>
              )}
              <p className={styles.dNote}>Imagen de prototipo, mostrada sin ampliar. Sin precio ni fecha de lanzamiento.</p>
            </div>
            <div className={styles.dControls}>
              <button type="button" onClick={() => step(-1)} aria-label="Tabla anterior">
                ← Anterior
              </button>
              <button ref={closeBtn} type="button" onClick={() => dlg.current?.close()}>
                Vista general
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Tabla siguiente">
                Siguiente →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
