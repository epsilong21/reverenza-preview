'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { garmentById } from '@/data/garments'
import { BACK_TO_COLLECTION, DETAIL, FACES, type Face } from './content'
import { Lectura } from './Lectura'
import styles from './HeadOfChrist.module.css'

const G = (() => {
  const g = garmentById('head-of-christ')
  if (!g) throw new Error('Head of Christ V1.6: falta la prenda «head-of-christ» en garments.ts')
  return g
})()

const BOX = { aspectRatio: `${FACES.back.width} / ${FACES.back.height}` } as CSSProperties

/** Progreso (0–1) del recorrido de un contenedor «sticky»: escribe `--p` directamente en el nodo (sin re-render). */
function useStickyProgress(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const run = r.height - window.innerHeight
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0
      el.style.setProperty('--p', p.toFixed(4))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ref])
}

/**
 * HEAD OF CHRIST V1.6 — «La imagen y su ausencia». Experiencia individual de producto, aislada en el laboratorio.
 *  I · Aparición: la espalda REAL de la prenda, con la imagen encendida en un óvalo de luz sobre un campo negro; al hacer
 *      scroll la luz se retira hacia el rostro y la cámara avanza (la imagen vuelve a su ausencia).
 *  II · La luz (`Lectura`): el visitante toma la luz y concede la imagen por fragmentos.
 *  III · Ficha: frente (la ausencia) y espalda (la imagen) como díptico, datos de la ficha y navegación.
 * Sin Three.js ni librerías de animación: CSS + un canvas 2D. La escena solo se monta si la prenda está REVELADA (ver Gate).
 */
export function HeadOfChristStage() {
  const root = useRef<HTMLElement>(null)
  const hero = useRef<HTMLElement>(null)
  const ficha = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)
  const [inFicha, setInFicha] = useState(false)
  const [face, setFace] = useState<Face>('back')
  useStickyProgress(hero)

  useEffect(() => {
    document.title = 'Head of Christ — REVERENZA (experimento V1.6.1)'
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    const t = window.setTimeout(() => setReady(true), 2600) // tope por si la red va lenta
    return () => window.clearTimeout(t)
  }, [])

  // El HUD es fijo: sobre la ficha (plano claro) cambia a tinta oscura. Se escribe en el nodo, sin re-render.
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const top = ficha.current?.getBoundingClientRect().top ?? 1
      if (root.current) root.current.dataset.tone = top < 52 ? 'light' : 'dark'
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const el = ficha.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInFicha(true), { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <main ref={root} className={styles.root} data-ready={ready} data-tone="dark">
      <header className={styles.hud}>
        <Link href={BACK_TO_COLLECTION} prefetch={false} className={styles.hudBack}>
          <span aria-hidden="true">←</span> Colección
        </Link>
        <p className={styles.hudKicker}>
          <span>MNFSTO — ART DEPT</span>
          <span>REVERENZA · III / VIII</span>
        </p>
        <a href="#ficha" className={styles.hudFicha}>
          Ficha <span aria-hidden="true">↓</span>
        </a>
      </header>

      {/* ───────── Momento I · Aparición ───────── */}
      <section ref={hero} className={styles.hero} aria-label="Apertura">
        <div className={styles.heroStick}>
          <div className={styles.field} aria-hidden="true">
            <span className={styles.pool} />
          </div>

          <div className={styles.cam}>
            <div className={styles.garmentBox} style={BOX}>
              <span className={styles.ring} data-r="a" aria-hidden="true" />
              <span className={styles.ring} data-r="b" aria-hidden="true" />
              <Image
                src={FACES.back.src}
                alt={FACES.back.alt}
                width={FACES.back.width}
                height={FACES.back.height}
                priority
                loading="eager"
                draggable={false}
                className={styles.heroBase}
                onLoad={() => setReady(true)}
              />
              <Image src={FACES.back.src} alt="" aria-hidden="true" width={FACES.back.width} height={FACES.back.height} loading="eager" draggable={false} className={styles.heroLit} />
            </div>
          </div>

          <div className={styles.grain} aria-hidden="true" />

          <div className={styles.heroText}>
            <h1 className={styles.title}>
              <span className={styles.line}>
                <span>Head</span>
              </span>
              <span className={styles.line}>
                <span>
                  of <em>Christ</em>
                </span>
              </span>
            </h1>
            <p className={styles.dek}>La imagen y su ausencia.</p>
            <p className={styles.heroSpec}>
              Camiseta {G.fit.toLowerCase()} · {G.fabric.name} · negro
            </p>
          </div>

          <a href="#lectura" className={styles.cue}>
            Seguir la luz <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      {/* ───────── Momento II · La luz ───────── */}
      <Lectura />

      {/* ───────── Momento III · Ficha ───────── */}
      <section id="ficha" ref={ficha} className={styles.ficha} data-in={inFicha} aria-labelledby="ficha-title">
        <div className={styles.fichaHead} data-r style={{ '--d': 0 } as CSSProperties}>
          <p className={styles.eyebrowInk}>
            <span>III</span> Ficha
          </p>
          <h2 id="ficha-title" className={styles.fichaName}>
            {G.name}
          </h2>
          <p className={styles.fichaType}>Camiseta {G.fit.toLowerCase()} · color negro</p>
          <p className={styles.status}>
            <span className={styles.dot} aria-hidden="true" />
            Revelada · a la vista
          </p>
        </div>

        <div className={styles.diptych} data-face={face}>
          <div className={styles.faceSeg} role="group" aria-label="Cara de la prenda">
            {(['front', 'back'] as const).map((f) => (
              <button key={f} type="button" aria-pressed={face === f} onClick={() => setFace(f)}>
                {f === 'front' ? 'Frente' : 'Espalda'}
              </button>
            ))}
          </div>
          {(['front', 'back'] as const).map((f, i) => (
            <figure key={f} className={styles.dFace} data-face={f} data-r style={{ '--d': 1 + i } as CSSProperties}>
              <div className={styles.dBox}>
                <Image src={FACES[f].src} alt={FACES[f].alt} width={FACES[f].width} height={FACES[f].height} loading="lazy" draggable={false} sizes="(min-width: 900px) 40vw, 92vw" />
              </div>
              <figcaption>
                <b>{f === 'front' ? 'Frente · la ausencia' : 'Espalda · la imagen'}</b>
                <span>
                  {f === 'front'
                    ? 'Dos estampados de 10 cm en el pecho y MSTO (6 cm) en la manga. Texto sólido en semialta; demás detalles en plano.'
                    : 'Obra en plano (41 cm). Texto sólido en semialta y texto desgastado. Aplique de cuero negro bajo el cuello.'}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <dl className={styles.spec}>
          <div data-r style={{ '--d': 1 } as CSSProperties}>
            <dt>Corte</dt>
            <dd>{G.fit}</dd>
          </div>
          <div data-r style={{ '--d': 2 } as CSSProperties}>
            <dt>Tela</dt>
            <dd>{G.fabric.name}</dd>
          </div>
          <div data-r style={{ '--d': 3 } as CSSProperties}>
            <dt>Color</dt>
            <dd>
              <i className={styles.swatch} style={{ background: G.fabric.color }} aria-hidden="true" />
              Negro
            </dd>
          </div>
          <div data-r style={{ '--d': 4 } as CSSProperties}>
            <dt>Estampado · frente</dt>
            <dd>{G.print.front}</dd>
          </div>
          <div data-r style={{ '--d': 5 } as CSSProperties}>
            <dt>Estampado · espalda</dt>
            <dd>{G.print.back}</dd>
          </div>
          <div data-r style={{ '--d': 6 } as CSSProperties}>
            <dt>Manga</dt>
            <dd>MSTO (6 cm)</dd>
          </div>
          <div data-r style={{ '--d': 7 } as CSSProperties}>
            <dt>Confección</dt>
            <dd>
              <ul className={styles.detailList}>
                {G.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className={styles.proofs} data-r style={{ '--d': 2 } as CSSProperties}>
          <h3 className={styles.proofsTitle}>Insumos de la ficha · a tamaño real</h3>
          <ul>
            {(
              [
                ['Aplique de cuero', DETAIL.leather],
                ['Marquilla', DETAIL.tag],
                ['Estampado frontal', DETAIL.chest1],
                ['Estampado frontal', DETAIL.chest2],
              ] as const
            ).map(([label, d], i) => (
              <li key={i}>
                <span className={styles.proofImg}>
                  <Image src={d.src} alt={d.alt} width={d.width} height={d.height} loading="lazy" draggable={false} sizes="(min-width: 900px) 20vw, 44vw" />
                </span>
                <span className={styles.proofCap}>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <nav className={styles.fichaNav} aria-label="Navegación de la prenda" data-r style={{ '--d': 3 } as CSSProperties}>
          <Link href={BACK_TO_COLLECTION} prefetch={false} className={styles.navLink}>
            <span aria-hidden="true">←</span> Volver a la colección
          </Link>
          <a href="#lectura" className={styles.navLink}>
            Volver a la luz <span aria-hidden="true">↑</span>
          </a>
          <button type="button" className={styles.navLink} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Volver a la prenda <span aria-hidden="true">↑</span>
          </button>
        </nav>

        <p className={styles.fichaNote}>
          <span>
          Imágenes provisionales: mockups de la ficha técnica. Sin precio ni disponibilidad confirmados. La estampa trasera cita «Guido Reni»,
          «Head of Christ Crowned with Thorns» y «1640»; los permisos de reproducción de la obra siguen pendientes.
          </span>
        </p>
      </section>
    </main>
  )
}
