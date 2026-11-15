'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import { CROP, FACES, FRAGMENTS, HOME, OVAL, WINDOW_ASPECT, type Fragment } from './content'
import { COMPLETE_AT, LightEngine } from './lightEngine'
import styles from './HeadOfChrist.module.css'

const BOOST = 1.5 // sobremuestreo del lienzo: la cámara acerca hasta ×1,5
const TOUCH_LIFT = 56 // px: en táctil la luz va por encima del dedo, que si no la tapa
const TAP_SLOP = 10 // px: un toque que se mueve más que esto es un gesto de desplazamiento, no un toque
const TAP_MS = 320 // ms que dura la luz de un toque puntual

interface Cam {
  s: number
  tx: number
  ty: number
}
const CAM_HOME: Cam = { s: 1, tx: 0, ty: 0 }

/** Cámara que lleva el punto (x, y) de la ventana a su centro con zoom `s`, sin salirse de la imagen. */
function camFor(x: number, y: number, s: number): Cam {
  const clamp = (v: number) => Math.min(0, Math.max(1 - s, v))
  return { s, tx: clamp(0.5 - s * x), ty: clamp(0.5 - s * y) }
}

/** Óvalo de la estampa dibujado como línea (límite explorable), en coordenadas de la ventana. */
const RING: CSSProperties = {
  left: `${(OVAL.cx - OVAL.rx) * 100}%`,
  top: `${(OVAL.cy - OVAL.ry) * 100}%`,
  width: `${OVAL.rx * 200}%`,
  height: `${OVAL.ry * 200}%`,
}

/**
 * MOMENTO II — «La luz». La espalda real de la prenda aparece en penumbra (la imagen casi ausente) y la luz que mueve el
 * visitante —un óvalo, como el de la estampa— concede la imagen por fragmentos. La luz deja un rastro que se apaga y una
 * huella tenue; al recorrer buena parte del óvalo (`COMPLETE_AT` %), la imagen se queda encendida.
 *  - Ratón: la luz sigue al puntero.
 *  - Táctil: el documento SIEMPRE se desplaza (`touch-action: pan-y`); un toque enciende un punto y, para arrastrar la luz,
 *    se activa «Explorar con luz» (el único estado con `touch-action: none`), que se abandona con «Salir de la luz», con
 *    Esc o al alejarse la ventana de la pantalla.
 *  - Teclado: la ventana es enfocable; flechas mueven la luz, Intro enciende/apaga todo, Esc reinicia.
 *  - Sin pulsar nada en la ventana: cuatro fragmentos (con cámara), «Iluminar todo» y «Reiniciar».
 *  - Movimiento reducido: empieza encendida, sin deriva ni apagado gradual; cámara y luz saltan.
 */
export function Lectura() {
  const inner = useRef<HTMLDivElement>(null)
  const win = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imgEl = useRef<HTMLImageElement>(null)
  const engine = useRef<LightEngine | null>(null)
  const pointer = useRef({ hover: false, down: false, kbd: false, tap: false })
  const touchStart = useRef<{ x: number; y: number; id: number } | null>(null)
  const tapTimer = useRef(0)
  const [reduced] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false))
  const [hold, setHold] = useState(reduced)
  const [pct, setPct] = useState(0)
  const [frag, setFrag] = useState<Fragment | null>(null)
  const [cam, setCam] = useState<Cam>(CAM_HOME)
  const [engaged, setEngaged] = useState(false)
  const [explore, setExplore] = useState(false)

  // ── motor ──
  useEffect(() => {
    const c = canvas.current
    const img = imgEl.current
    const el = inner.current
    if (!c || !img || !el) return
    let eng: LightEngine
    try {
      eng = new LightEngine({
        canvas: c,
        img,
        crop: CROP,
        oval: OVAL,
        home: HOME,
        reduced,
        boost: BOOST,
        onCoverage: setPct,
        onHold: (h) => {
          setHold(h)
          if (h) {
            setFrag(null) // «iluminar todo» muestra la imagen entera: la cámara vuelve a la vista general
            setCam(CAM_HOME)
          }
        },
        onLamp: (l, on) => {
          el.style.setProperty('--lx', l.x.toFixed(4))
          el.style.setProperty('--ly', l.y.toFixed(4))
          el.style.setProperty('--lrx', l.rx.toFixed(4))
          el.style.setProperty('--lry', l.ry.toFixed(4))
          el.dataset.lamp = on ? 'on' : 'off'
        },
      })
    } catch {
      return // sin canvas: la ventana queda como imagen en penumbra y los controles siguen
    }
    engine.current = eng
    if (reduced) eng.setHold(true)
    if (img.complete && img.naturalWidth) eng.imageReady()
    const ro = new ResizeObserver(() => eng.resize())
    ro.observe(c)
    const io = new IntersectionObserver(([e]) => eng.setVisible(e.isIntersecting), { threshold: 0.04 })
    io.observe(c)
    return () => {
      ro.disconnect()
      io.disconnect()
      eng.destroy()
      engine.current = null
    }
  }, [reduced])

  // «Explorar con luz» no puede retener al visitante: al salir la ventana de la pantalla, el modo se abandona.
  useEffect(() => {
    if (!explore) return
    const w = win.current
    if (!w) return
    const io = new IntersectionObserver(([e]) => !e.isIntersecting || e.intersectionRatio < 0.3 ? setExplore(false) : undefined, { threshold: [0, 0.3, 0.6] })
    io.observe(w)
    return () => io.disconnect()
  }, [explore])

  const lampOn = useCallback(() => {
    const p = pointer.current
    engine.current?.setLampOn(p.down || p.hover || p.kbd || p.tap || !!frag)
  }, [frag])

  useEffect(() => {
    lampOn()
  }, [lampOn])

  useEffect(() => () => window.clearTimeout(tapTimer.current), [])

  // ── puntero ──
  const toInner = useCallback((e: RPointerEvent) => {
    const r = inner.current?.getBoundingClientRect()
    if (!r || !r.width) return null
    const lift = e.pointerType === 'mouse' ? 0 : TOUCH_LIFT
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - lift - r.top) / r.height }
  }, [])

  const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
  const point = useCallback(
    (e: RPointerEvent, snap: boolean) => {
      const p = toInner(e)
      if (!p) return
      engine.current?.touched()
      setEngaged(true)
      engine.current?.aim({ x: clamp01(p.x), y: clamp01(p.y), rx: HOME.rx, ry: HOME.ry }, snap)
    },
    [toInner],
  )

  /** Táctil fuera del modo explorar: la luz solo se enciende con un toque (no con un gesto de desplazamiento). */
  const isScrollTouch = (e: RPointerEvent) => e.pointerType !== 'mouse' && !explore

  const onDown = (e: RPointerEvent) => {
    pointer.current.kbd = false
    if (isScrollTouch(e)) {
      touchStart.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
      return
    }
    pointer.current.down = true
    if (e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId)
    point(e, e.pointerType !== 'mouse')
    lampOn()
  }
  const onMove = (e: RPointerEvent) => {
    if (isScrollTouch(e)) return
    if (e.pointerType === 'mouse') pointer.current.hover = true
    else if (!pointer.current.down) return
    point(e, false)
    lampOn()
  }
  const onUp = (e: RPointerEvent) => {
    const s = touchStart.current
    if (s && s.id === e.pointerId) {
      touchStart.current = null
      // un toque (no un desplazamiento, que llega como `pointercancel`) enciende un punto un instante
      if (e.type === 'pointerup' && Math.hypot(e.clientX - s.x, e.clientY - s.y) <= TAP_SLOP) {
        point(e, true)
        pointer.current.tap = true
        lampOn()
        window.clearTimeout(tapTimer.current)
        tapTimer.current = window.setTimeout(() => {
          pointer.current.tap = false
          lampOn()
        }, TAP_MS)
      }
      return
    }
    pointer.current.down = false
    if (e.pointerType !== 'mouse') pointer.current.hover = false
    lampOn()
  }
  const onLeave = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.current.hover = false
    lampOn()
  }

  // ── teclado ──
  const onKey = (e: RKeyboardEvent) => {
    const eng = engine.current
    if (!eng || e.altKey || e.ctrlKey || e.metaKey) return
    const step = e.shiftKey ? 0.12 : 0.05
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (d[e.key]) {
      e.preventDefault()
      pointer.current.kbd = true
      eng.touched()
      setEngaged(true)
      eng.nudge(d[e.key][0], d[e.key][1])
      lampOn()
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggleHold()
    } else if (e.key === 'Escape') {
      if (explore) setExplore(false)
      else reset()
    }
  }

  // ── controles ──
  const toggleHold = () => {
    const eng = engine.current
    if (!eng) return
    eng.touched()
    setEngaged(true)
    eng.setHold(!eng.hold)
  }

  const pickFragment = (f: Fragment) => {
    const eng = engine.current
    if (!eng) return
    eng.touched()
    setEngaged(true)
    if (frag?.id === f.id) {
      setFrag(null)
      setCam(CAM_HOME)
      eng.aim({ ...HOME })
      return
    }
    setFrag(f)
    setCam(camFor(f.x, f.y, f.zoom))
    eng.aim({ x: f.x, y: f.y, rx: f.rx, ry: f.ry })
    if (eng.hold) eng.setHold(false)
  }

  const toggleExplore = () => {
    setExplore((v) => !v)
    // al explorar, la luz sale del fragmento elegido y vuelve a la vista general
    if (!explore && frag) {
      setFrag(null)
      setCam(CAM_HOME)
    }
    engine.current?.touched()
  }

  const reset = () => {
    setFrag(null)
    setCam(CAM_HOME)
    setEngaged(false)
    setExplore(false)
    pointer.current = { hover: false, down: false, kbd: false, tap: false }
    touchStart.current = null
    engine.current?.reset()
    if (reduced) engine.current?.setHold(true)
  }

  const colStyle = { '--aspect': WINDOW_ASPECT } as CSSProperties
  const imgStyle: CSSProperties = {
    width: `${100 / CROP.w}%`,
    height: `${100 / CROP.h}%`,
    left: `${(-CROP.x / CROP.w) * 100}%`,
    top: `${(-CROP.y / CROP.h) * 100}%`,
  }
  const camStyle: CSSProperties = { transform: `translate(${cam.tx * 100}%, ${cam.ty * 100}%) scale(${cam.s})` }
  const done = pct >= COMPLETE_AT
  const state = hold ? 'imagen encendida' : frag ? 'fragmento iluminado' : explore ? 'luz activa' : 'en penumbra'

  return (
    <section id="lectura" className={styles.lectura} aria-labelledby="lectura-title" data-hold={hold} data-engaged={engaged} data-explore={explore}>
      <div className={styles.lecturaGrid}>
        <header className={styles.lecturaHead}>
          <p className={styles.eyebrow}>
            <span>II</span> La luz
          </p>
          <h2 id="lectura-title" className={styles.lecturaTitle}>
            La imagen{' '}
            <br />
            solo existe
            <br />
            <em>donde la tocas.</em>
          </h2>
          <p className={styles.lecturaLead}>
            Pasa la luz por la espalda de la prenda. Lo que no ilumines vuelve a la sombra; al recorrer buena parte del óvalo, la imagen se queda encendida.
          </p>
        </header>

        <div className={styles.winCol} style={colStyle}>
          <div
            ref={win}
            className={styles.win}
            tabIndex={0}
            role="group"
            aria-label="Ventana de luz sobre la espalda de la prenda"
            aria-describedby="lectura-keys"
            data-explore={explore}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerLeave={onLeave}
            onKeyDown={onKey}
            onFocus={() => {
              if (!pointer.current.down) {
                pointer.current.kbd = true
                lampOn()
              }
            }}
            onBlur={() => {
              pointer.current.kbd = false
              lampOn()
            }}
          >
            <div ref={inner} className={styles.inner} style={camStyle} data-lamp="off">
              {/* la imagen en penumbra: la espalda REAL, atenuada por CSS (queda una pista del óvalo, no el rostro) */}
              <Image
                ref={imgEl}
                src={FACES.back.src}
                alt={FACES.back.alt}
                width={FACES.back.width}
                height={FACES.back.height}
                loading="eager"
                draggable={false}
                className={styles.base}
                style={imgStyle}
                onLoad={() => engine.current?.imageReady()}
              />
              {/* el límite de la región explorable: el óvalo de la estampa, dibujado como línea fina */}
              <span className={styles.ovalHint} style={RING} aria-hidden="true" />
              {/* la imagen concedida: los mismos píxeles, solo donde la luz los toca */}
              <canvas ref={canvas} className={styles.lit} aria-hidden="true" />
              <span className={styles.glow} aria-hidden="true" />
            </div>
            <span className={styles.crop} data-c="tl" aria-hidden="true" />
            <span className={styles.crop} data-c="tr" aria-hidden="true" />
            <span className={styles.crop} data-c="bl" aria-hidden="true" />
            <span className={styles.crop} data-c="br" aria-hidden="true" />
            <span className={styles.ticks} aria-hidden="true" />
            <p className={styles.hint} aria-hidden="true">
              <span className={styles.hintFine}>Mueve el ratón sobre la imagen</span>
              <span className={styles.hintTouch}>{explore ? 'Desliza el dedo sobre la imagen' : 'Toca la imagen · o «Explorar con luz»'}</span>
            </p>
          </div>
          <p className={styles.fig} aria-hidden="true">
            <span>Fig. 02</span>
            <span>Espalda · detalle de la estampa</span>
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.bar}>
            <div className={styles.meter} role="meter" aria-label="Recorrido de la luz sobre la imagen" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${pct} %`}>
              <span className={styles.meterLabel} aria-hidden="true">
                <span>
                  Recorrido <b>{String(pct).padStart(2, '0')}</b> %
                </span>
                <span>{done ? 'Imagen completa' : `Se enciende al ${COMPLETE_AT} %`}</span>
              </span>
              <span className={styles.meterBar} aria-hidden="true">
                <i style={{ transform: `scaleX(${pct / 100})` }} />
                <u style={{ left: `${COMPLETE_AT}%` }} />
              </span>
            </div>

            <div className={styles.row}>
              <button type="button" className={`${styles.btn} ${styles.btnExplore}`} aria-pressed={explore} onClick={toggleExplore}>
                {explore ? 'Salir de la luz' : 'Explorar con luz'}
              </button>
              <button type="button" className={styles.btn} aria-pressed={hold} onClick={toggleHold}>
                {hold ? 'Apagar la luz' : 'Iluminar todo'}
              </button>
              <button type="button" className={styles.btnGhost} onClick={reset}>
                Reiniciar
              </button>
            </div>
          </div>

          <div role="group" aria-label="Fragmentos de la imagen" className={styles.frags}>
            {FRAGMENTS.map((f, i) => (
              <button key={f.id} type="button" className={styles.frag} aria-pressed={frag?.id === f.id} onClick={() => pickFragment(f)}>
                <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
                {f.label}
              </button>
            ))}
          </div>

          <p className={styles.note} aria-live="polite" aria-atomic="true">
            {frag ? frag.note : hold ? 'La imagen completa, encendida.' : explore ? 'Luz activa: desliza el dedo sobre la imagen. «Salir de la luz» devuelve el desplazamiento.' : 'Elige un fragmento o mueve la luz tú mismo.'}
          </p>

          <p id="lectura-keys" className={styles.keys}>
            <span className={styles.keysPointer}>Estado: {state}. </span>
            <span className={styles.keysFine}>Mueve el ratón sobre la imagen. </span>
            <span className={styles.keysTouch}>Toca la imagen para encender un punto, o activa «Explorar con luz» y desliza. </span>
            <span className={styles.keysKbd}>Con el teclado: flechas para mover la luz, Intro para encender o apagar todo, Esc para reiniciar.</span>
          </p>
        </div>
      </div>
    </section>
  )
}
