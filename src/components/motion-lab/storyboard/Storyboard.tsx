'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import styles from './Storyboard.module.css'

/**
 * STORYBOARD V3.3 — tres fotogramas ESTÁTICOS del MISMO espacio. Sin GSAP, sin scroll, sin movimiento.
 *
 * Concepto «Arcada de láminas»: una galería de piedra con ocho nichos (I–VIII, uno por prenda). Las prendas cuelgan de un cable
 * delante de su nicho, a distintas profundidades; la luz entra desde arriba a la izquierda y cada prenda proyecta su sombra
 * sobre el muro (más lejos del muro = sombra más desplazada y más difusa).
 *
 * Un único modelo de cámara (proyección en perspectiva con la cámara solo trasladándose, sin rotar) calcula TODO: muro, nichos,
 * suelo, prendas y sombras. Los tres fotogramas son tres posiciones de esa cámara en el mismo mundo: no se teletransporta nada.
 */
const F = 10 // distancia focal (unidades de mundo)
const A = '/reverenza/assets'
const BLAKE = { src: `${A}/blake-ancient/front-trim.webp`, w: 1288, h: 1342 }
const CRUCI = { src: `${A}/crucifixion/front-trim.webp`, w: 1280, h: 1380 }
const WALL_Z = 7
const GARMENT_H = 7.4 // alto real (mundo) de ambas prendas: misma escala en los tres fotogramas
const LIGHT = { x: 0.3, y: 0.12 } // dirección de la luz (desplazamiento de sombra por unidad de distancia al muro)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

type Cam = { x: number; y: number; z: number }
type Look = { blur: number; br: number }
type Frame = {
  name: string
  cam: Cam
  blake: Look
  cruci: Look
  spot: { x: number; y: number; r: number } // foco cálido sobre el protagonista (en % del encuadre)
}
type Mode = { pitch: number; nicheW: number; bz: number; cz: number; frames: Frame[] }

const DESK: Mode = {
  pitch: 14,
  nicheW: 8.4,
  bz: 4.5,
  cz: 1.5,
  frames: [
    { name: 'Presentación', cam: { x: -47.6, y: 4.7, z: 3 }, blake: { blur: 0, br: 1 }, cruci: { blur: 0, br: 0.9 }, spot: { x: 50, y: 42, r: 48 } },
    { name: 'Encuentro', cam: { x: -42, y: 4.7, z: -2 }, blake: { blur: 1, br: 0.82 }, cruci: { blur: 0, br: 1 }, spot: { x: 70, y: 45, r: 42 } },
    { name: 'Revelación', cam: { x: -33.9, y: 4.5, z: 1 }, blake: { blur: 3, br: 0.7 }, cruci: { blur: 0, br: 1.04 }, spot: { x: 52, y: 42, r: 46 } },
  ],
}
const MOB: Mode = {
  pitch: 8.2,
  nicheW: 6.6,
  bz: 4.5,
  cz: 1.5,
  frames: [
    { name: 'Presentación', cam: { x: -28.7, y: 4.7, z: -4 }, blake: { blur: 0, br: 1 }, cruci: { blur: 0, br: 0.9 }, spot: { x: 50, y: 42, r: 70 } },
    { name: 'Encuentro', cam: { x: -24.6, y: 4.7, z: -19 }, blake: { blur: 0.6, br: 0.85 }, cruci: { blur: 0, br: 1 }, spot: { x: 64, y: 46, r: 60 } },
    { name: 'Revelación', cam: { x: -20.5, y: 4.5, z: -3 }, blake: { blur: 2, br: 0.7 }, cruci: { blur: 0, br: 1.04 }, spot: { x: 50, y: 44, r: 65 } },
  ],
}

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [s, setS] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setS({ w: el.clientWidth, h: el.clientHeight })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return s
}

export function Storyboard() {
  const [n, setN] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const size = useSize(stage)
  const mob = !!size && size.w < 700
  const mode = mob ? MOB : DESK
  const fr = mode.frames[n]

  const body =
    size &&
    (() => {
      const { w: W, h: H } = size
      const u = H / 10
      const cam = fr.cam
      const sc = (z: number) => F / (F + z - cam.z)
      const X = (x: number, z: number) => W / 2 + (x - cam.x) * sc(z) * u
      const Y = (y: number, z: number) => H / 2 - (y - cam.y) * sc(z) * u
      const sw = sc(WALL_Z) * u // px por unidad de mundo en el plano del muro
      const baseY = Y(0, WALL_Z)
      const nx = (i: number) => (i - 3.5) * mode.pitch

      // Suelo: losas en perspectiva (mismo modelo de cámara)
      const zNear = cam.z - F + F / 3
      const floorLines: string[] = []
      const fy = (z: number) => H / 2 + cam.y * sc(z) * u
      for (let z = Math.ceil(zNear / 3) * 3; z <= WALL_Z; z += 3) floorLines.push(`M0 ${fy(z)}H${W}`)
      for (let x = Math.floor((cam.x - 40) / 5) * 5; x <= cam.x + 40; x += 5) floorLines.push(`M${X(x, WALL_Z)} ${fy(WALL_Z)}L${X(x, zNear)} ${fy(zNear)}`)

      const garment = (id: 'blake' | 'cruci') => {
        const d = id === 'blake' ? BLAKE : CRUCI
        const look = fr[id]
        const x = nx(id === 'blake' ? 0 : 1)
        const z = id === 'blake' ? mode.bz : mode.cz
        const gy = id === 'blake' ? 1.7 : 1.3
        const h = GARMENT_H
        const wUnits = (h * d.w) / d.h
        const s = sc(z) * u
        const dist = WALL_Z - z
        // sombra proyectada sobre el muro: misma silueta, desplazada según la luz y la distancia; más difusa cuanto más lejos
        const shW = wUnits * sw * (1 + dist * 0.012)
        const shH = h * sw * (1 + dist * 0.012)
        const shCx = X(x + LIGHT.x * dist, WALL_Z)
        const shCy = Y(gy + h / 2 - LIGHT.y * dist, WALL_Z)
        const cx = X(x, z)
        const top = Y(gy + h, z)
        return (
          <Fragment key={id}>
            <Image
              className={styles.shadow}
              src={d.src}
              width={d.w}
              height={d.h}
              alt=""
              aria-hidden="true"
              draggable={false}
              style={{ left: shCx - shW / 2, top: shCy - shH / 2, width: shW, height: shH, filter: `brightness(0) blur(${dist * sw * 0.03 + 2}px)`, opacity: 0.3 * look.br }}
            />
            <span className={styles.cord} style={{ left: cx - 1, height: Math.max(0, top) }} aria-hidden="true" />
            <span className={styles.ring} style={{ left: cx - 4, top: top - 4 }} aria-hidden="true" />
            <Image
              className={styles.tee}
              src={d.src}
              width={d.w}
              height={d.h}
              draggable={false}
              priority
              alt={id === 'blake' ? 'Camiseta Blake Ancient, vista frontal (mockup provisional)' : 'Camiseta Crucifixion, vista frontal (mockup provisional)'}
              style={{ left: cx - (wUnits * s) / 2, top, width: wUnits * s, height: h * s, filter: `blur(${look.blur}px) brightness(${look.br})` }}
            />
          </Fragment>
        )
      }

      return (
        <>
          <div className={styles.wall} />
          {Array.from({ length: 8 }, (_, i) => {
            const w = mode.nicheW
            const left = X(nx(i) - w / 2, WALL_Z)
            if (left > W + 50 || left + w * sw < -50) return null
            const rev = i < 2
            const hh = 10.6
            const niche: CSSProperties = {
              left,
              top: Y(0.9 + hh, WALL_Z),
              width: w * sw,
              height: hh * sw,
              borderRadius: `${(w * sw) / 2}px ${(w * sw) / 2}px 0 0`,
              boxShadow: `inset ${0.9 * sw}px ${0.8 * sw}px ${1.8 * sw}px rgba(30,14,4,0.5), 0 0 0 ${0.28 * sw}px rgba(250,243,226,0.7), ${0.6 * sw}px ${0.5 * sw}px ${1.2 * sw}px rgba(60,40,20,0.28)`,
            }
            return (
              <Fragment key={i}>
                <div className={styles.niche} data-rev={rev} style={niche} />
                <span className={styles.numeral} data-rev={rev} style={{ left: left + (w * sw) / 2, top: Y(0.9 + hh + 1.6, WALL_Z), fontSize: 1.25 * sw }}>
                  {ROMAN[i]}
                </span>
              </Fragment>
            )
          })}
          <div className={styles.floor} style={{ top: baseY }} />
          <svg className={styles.slabs} width={W} height={H} aria-hidden="true">
            <path d={floorLines.join('')} />
          </svg>
          <div className={styles.skirting} style={{ top: baseY - 0.7 * sw, height: 0.7 * sw }} />
          {garment('blake')}
          {garment('cruci')}
          <div
            className={styles.light}
            style={{ background: `radial-gradient(ellipse ${fr.spot.r}% ${fr.spot.r * 1.2}% at ${fr.spot.x}% ${fr.spot.y}%, rgba(255,218,160,0.32), transparent 70%)` }}
          />
          <div className={styles.vignette} />
        </>
      )
    })()

  return (
    <main className={styles.page}>
      <header className={styles.bar}>
        <Link href="/motion-lab" prefetch={false} className={styles.back}>
          ← Motion Lab
        </Link>
        <div className={styles.tabs} role="group" aria-label="Fotograma">
          {mode.frames.map((f, i) => (
            <button key={f.name} type="button" aria-pressed={n === i} onClick={() => setN(i)}>
              {i + 1}
              <span className={styles.long}> · {f.name}</span>
            </button>
          ))}
        </div>
        <span className={styles.note}>Estático · sin movimiento</span>
      </header>

      <div ref={stage} className={styles.stage} data-frame={n + 1}>
        {body}
        <p className={styles.meta}>
          <span>MNFSTO — ART DEPT</span>
          <span>Fotograma {n + 1}/3</span>
        </p>
        {n === 0 && (
          <p className={styles.cap}>
            <b>I</b> Blake Ancient <span>Candem · negro lavado · oversize</span>
          </p>
        )}
        {n === 1 && (
          <p className={styles.cap}>
            <b>I + II</b> Dos prendas, dos planos <span>Blake Ancient · Crucifixion</span>
          </p>
        )}
        {n === 2 && (
          <>
            <h1 className={styles.word}>REVERENZA</h1>
            <p className={styles.cap} data-top>
              <b>II</b> Crucifixion <span>Suiza · crudo · oversize</span>
            </p>
          </>
        )}
      </div>
    </main>
  )
}
