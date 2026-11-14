'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import { garmentById } from '@/data/garments'
import { CREDIT } from '../editions/credits'
import { BACK_TO_COLLECTION, DETAILS, FACES, VIEWS, VIEW_BY_ID, type Face, type ViewId } from './views'
import { archivoBlack, barlow } from './titleFonts'
import styles from './Crucifixion.module.css'

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const CHAMBER = `${BP}/crucifixion-v14/chamber.webp`
const PRINT_PLATE = { src: `${BP}/reverenza/assets/crucifixion/detail-02-print-back.webp`, width: 426, height: 592 }
const TITLE = ['CRUCI', 'FIXION']

const G = (() => {
  const g = garmentById('crucifixion')
  if (!g) throw new Error('Crucifixion V1.4: falta la prenda «crucifixion» en garments.ts')
  return g
})()

const OTHER: Record<Face, Face> = { front: 'back', back: 'front' }

/**
 * CRUCIFIXION V1.4 — «La materia y el sacrificio». Experiencia individual de producto, aislada en el laboratorio.
 *  Momento I (encuentro): una cámara de yeso en sombra, el título tras la prenda y la prenda enorme bajo un haz de luz.
 *  Momento II (exploración): frente ⇄ espalda (giro) y tres acercamientos con cámara y luz propias, con detalles REALES de la ficha.
 *  Momento III (ficha): papel hueso con los datos de la ficha, el estado y el regreso a la colección.
 * Estado = una sola variable (`view`); la cámara y la luz son CSS sobre `data-view` (sin timelines que limpiar, sin scroll controlado).
 */
export function CrucifixionStage() {
  const [view, setView] = useState<ViewId>('front')
  const [ready, setReady] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const info = useRef<HTMLElement>(null)
  const [inInfo, setInInfo] = useState(false)
  // V1.4.2: ?titulo=a|b activa una tipografía candidata para el título; sin parámetro = el original V1.4.1
  const [titleVar] = useState<string | undefined>(() => {
    const t = new URLSearchParams(window.location.search).get('titulo')
    return t === 'a' || t === 'b' ? t : undefined
  })

  const v = VIEW_BY_ID[view]
  const face = v.face
  const isDetail = view !== face
  const idx = VIEWS.findIndex((x) => x.id === view) + 1

  const flip = useCallback(() => setView((cur) => OTHER[VIEW_BY_ID[cur].face]), [])
  const toggleDetail = useCallback((id: ViewId) => setView((cur) => (cur === id ? VIEW_BY_ID[id].face : id)), [])

  // ── llegada: la escena arranca cuando la prenda ya está decodificada (con un tope, por si la red va lenta) ──
  useEffect(() => {
    // V1.4.1: la escena se monta tras el primer pintado (carga diferida); si se llegó con teclado, el navegador podía dejar la página al final. Se entra siempre por arriba.
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    const t = window.setTimeout(() => setReady(true), 2800)
    return () => window.clearTimeout(t)
  }, [])

  // ── teclado: ← → giran, Esc sale de un acercamiento ──
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const el = e.target as HTMLElement | null
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        flip()
      } else if (e.key === 'Escape') {
        setView((cur) => VIEW_BY_ID[cur].face)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flip])

  // ── paralaje de puntero (solo ratón real, sin movimiento reducido) y deslizar para girar (táctil) ──
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const mm = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!mm.matches) return
    let raf = 0
    let nx = 0
    let ny = 0
    const apply = () => {
      raf = 0
      el.style.setProperty('--mx', nx.toFixed(3))
      el.style.setProperty('--my', ny.toFixed(3))
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      nx = ((e.clientX - r.left) / r.width) * 2 - 1
      ny = ((e.clientY - r.top) / r.height) * 2 - 1
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const leave = () => {
      nx = 0
      ny = 0
      if (!raf) raf = requestAnimationFrame(apply)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const swipe = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: RPointerEvent) => {
    if (e.pointerType === 'mouse') return
    swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onUp = (e: RPointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s || e.pointerType === 'mouse') return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (Math.abs(dx) > 56 && Math.abs(dy) < 44) flip()
  }

  // ── Momento III: la ficha entra y sale con la visibilidad (reversible, sin scroll controlado) ──
  useEffect(() => {
    const el = info.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInInfo(e.isIntersecting), { threshold: 0.18 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const faceBox = (f: Face) => ({ aspectRatio: `${FACES[f].width} / ${FACES[f].height}`, '--mask': `url(${FACES[f].src})` }) as CSSProperties

  return (
    <main className={`${styles.root} ${barlow.variable} ${archivoBlack.variable}`} data-title={titleVar} data-view={view} data-face={face} data-detail={isDetail} data-ready={ready}>
      <div className={styles.stage} ref={stage} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (swipe.current = null)}>
        {/* ── planos, de lejos a cerca ── */}
        <div className={styles.bg} aria-hidden="true">
          <Image src={CHAMBER} alt="" fill sizes="(min-width: 700px) 160vw, 240vw" priority draggable={false} className={styles.bgImg} />
        </div>
        <div className={styles.shade} aria-hidden="true" />
        <div className={styles.beam} aria-hidden="true" />

        <h1 className={styles.title} aria-label="Crucifixion">
          {TITLE.map((w, wi) => (
            <span key={w} className={styles.word} aria-hidden="true">
              {w.split('').map((c, i) => (
                <span key={i} className={styles.ch} style={{ '--i': i + wi * 5 } as CSSProperties}>
                  {c}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <div className={styles.camWrap}>
          <div className={styles.cam}>
            {(['front', 'back'] as const).map((f) => (
              <div key={f} className={`${styles.face} ${f === 'front' ? styles.faceFront : styles.faceBack}`} aria-hidden={face !== f}>
                <div className={styles.faceBox} style={faceBox(f)}>
                  <Image
                    src={FACES[f].src}
                    alt={FACES[f].alt}
                    width={FACES[f].width}
                    height={FACES[f].height}
                    priority={f === 'front'}
                    loading="eager"
                    draggable={false}
                    className={styles.faceImg}
                    onLoad={f === 'front' ? () => setReady(true) : undefined}
                  />
                  <span className={styles.sheen} aria-hidden="true" />
                  <span className={styles.spot} aria-hidden="true" />
                  {/* señalización de los acercamientos: solo en las vistas generales; los controles accesibles están abajo */}
                  {DETAILS[f].map((id, n) => {
                    const sp = VIEW_BY_ID[id].spot
                    if (!sp) return null
                    return (
                      <button
                        key={id}
                        type="button"
                        className={styles.hot}
                        style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                        tabIndex={-1}
                        aria-hidden="true"
                        onClick={() => toggleDetail(id)}
                        data-n={n + 1}
                      >
                        <span />
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* acercamientos con detalle real de la ficha (a escala natural, nunca ampliado) */}
        {VIEWS.filter((x) => x.macro).map((x) => (
          <figure key={x.id} className={styles.macro} data-on={view === x.id} data-macro={x.id} aria-hidden={view !== x.id}>
            <Image
              src={x.macro!.src}
              alt={view === x.id ? x.macro!.alt : ''}
              width={x.macro!.width}
              height={x.macro!.height}
              loading="lazy"
              draggable={false}
              className={styles.macroImg}
            />
          </figure>
        ))}

        <div className={styles.grain} aria-hidden="true" />

        {/* ── interfaz ── */}
        <header className={styles.hud}>
          <Link href={BACK_TO_COLLECTION} prefetch={false} className={styles.hudBack}>
            <span aria-hidden="true">←</span> Colección
          </Link>
          <p className={styles.hudKicker}>
            <span>MNFSTO — ART DEPT</span>
            <span>REVERENZA · II / VIII</span>
          </p>
          <a href="#ficha" className={styles.hudFicha}>
            Ficha <span aria-hidden="true">↓</span>
          </a>
        </header>

        <aside className={styles.caption} aria-live="polite" aria-atomic="true">
          <p key={view} className={styles.capIn}>
            <span className={styles.capIdx}>
              {String(idx).padStart(2, '0')}
              <i aria-hidden="true"> / {String(VIEWS.length).padStart(2, '0')}</i>
            </span>
            <span className={styles.capTitle}>{v.title}</span>
            <span className={styles.capNote}>{v.note}</span>
          </p>
        </aside>

        <div className={styles.controls}>
          <div className={styles.seg} role="group" aria-label="Cara de la prenda">
            {(['front', 'back'] as const).map((f) => (
              <button key={f} type="button" aria-pressed={face === f} onClick={() => setView(f)}>
                {f === 'front' ? 'Frente' : 'Espalda'}
              </button>
            ))}
          </div>
          <div className={styles.chips} role="group" aria-label={`Acercamientos de la ${face === 'front' ? 'cara frontal' : 'espalda'}`}>
            {DETAILS[face].map((id) => {
              const d = VIEW_BY_ID[id]
              return (
                <button key={id} type="button" className={styles.chip} aria-pressed={view === id} onClick={() => toggleDetail(id)}>
                  <b aria-hidden="true">{String(VIEWS.findIndex((x) => x.id === id) + 1).padStart(2, '0')}</b>
                  {d.label}
                </button>
              )
            })}
          </div>
          <p className={styles.hint} aria-hidden="true">
            <span className={styles.hintKey}>← → giran · Esc sale</span>
            <span className={styles.hintTouch}>Desliza para girar</span>
          </p>
        </div>
      </div>

      {/* ───────── Momento III · ficha ───────── */}
      <section id="ficha" ref={info} className={styles.info} data-in={inInfo} aria-labelledby="ficha-title">
        <div className={styles.infoGrid}>
          <div className={styles.infoHead}>
            <p className={styles.infoKicker} data-r style={{ '--d': 0 } as CSSProperties}>
              REVERENZA · Prenda II
            </p>
            <h2 id="ficha-title" className={styles.infoName} data-r style={{ '--d': 1 } as CSSProperties}>
              {G.name}
            </h2>
            <p className={styles.infoType} data-r style={{ '--d': 2 } as CSSProperties}>
              Camiseta {G.fit.toLowerCase()} · color crudo
            </p>
            <p className={styles.status} data-r style={{ '--d': 3 } as CSSProperties}>
              <span className={styles.dot} aria-hidden="true" />
              Revelada · a la vista
            </p>
            <figure className={styles.plate} data-r style={{ '--d': 4 } as CSSProperties}>
              <Image src={PRINT_PLATE.src} alt="Obra trasera de Crucifixion, Francis Bacon, 1933 (recorte de la ficha técnica)" width={PRINT_PLATE.width} height={PRINT_PLATE.height} loading="lazy" draggable={false} />
              <figcaption>La obra · recorte de la ficha técnica</figcaption>
            </figure>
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
                Crudo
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
        </div>

        <nav className={styles.infoNav} aria-label="Navegación de la prenda" data-r style={{ '--d': 8 } as CSSProperties}>
          <Link href={BACK_TO_COLLECTION} prefetch={false} className={styles.infoBack}>
            <span aria-hidden="true">←</span> Volver a la colección
          </Link>
          <button type="button" className={styles.infoUp} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Volver a la prenda <span aria-hidden="true">↑</span>
          </button>
        </nav>

        <p className={styles.note} data-r style={{ '--d': 9 } as CSSProperties}>
          Imágenes provisionales: mockups de la ficha técnica. Sin precio ni disponibilidad confirmados.
        </p>
        <p className={styles.credit}>
          Fondo: detalle recortado y oscurecido de un fresco ·{' '}
          <Link href="/motion-lab/editions-study/creditos" prefetch={false}>
            Créditos y licencias
          </Link>{' '}
          · {CREDIT}
        </p>
      </section>
    </main>
  )
}
