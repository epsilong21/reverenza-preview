'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { garments, type Garment } from '@/data/garments'
import styles from './GarmentSheet.module.css'

type Side = 'front' | 'back'
const SIDES: readonly Side[] = ['front', 'back']
/** Índice de escalón para `data-enter` (ver «Motion pass V1» en globals.css). */
const idx = (i: number) => ({ '--i': i }) as React.CSSProperties

/**
 * Presentación SENCILLA de una prenda (modo presentación): para las prendas que aún no tienen experiencia artística propia.
 * Sin sticky ni scrub: nombre, frente/espalda, datos de la ficha y las imágenes de la propia ficha. Una sola estructura, variada por datos
 * (`garments.ts`). No inventa nada: lo que la ficha no dice se omite o se marca «por confirmar».
 * Movimiento (Motion pass V1): aparición escalonada con `data-enter` (CSS + <MotionEnter/>), cambio frente/espalda con fundido y
 * desplazamiento mínimo, parallax opcional por CSS. Solo transform y opacity.
 * La espalda no se pide hasta que hace falta: se monta al acercar el puntero/foco/dedo al selector o al elegirla. El cambio espera a que
 * esté cargada y decodificada (la vista actual sigue visible mientras tanto), el último clic gana y, si la carga falla, se queda la vista actual.
 */
export function GarmentSheet({ garment }: { garment: Garment }) {
  const [view, setView] = useState<Side>('front') // vista que SE VE
  const [want, setWant] = useState<Side>('front') // vista que se PIDE (estado del botón); coincide con `view` salvo mientras carga
  const [mounted, setMounted] = useState<Record<Side, boolean>>({ front: true, back: false })
  const imgs = useRef<Record<Side, HTMLImageElement | null>>({ front: null, back: null })
  const shown = useRef<Side>('front')
  const ticket = useRef(0)
  const index = garments.findIndex((g) => g.id === garment.id) + 1
  const titleId = `${garment.id}-title`

  const warm = (s: Side) => setMounted((m) => (m[s] ? m : { ...m, [s]: true }))
  const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
  const choose = async (s: Side) => {
    const t = ++ticket.current // el último clic gana: cualquier cambio pendiente queda anulado
    setWant(s)
    if (s === shown.current) return
    warm(s)
    // la imagen se monta en el siguiente render: se espera (unos fotogramas) a tener el elemento
    for (let n = 0; n < 6 && !imgs.current[s]; n++) await nextFrame()
    const el = imgs.current[s]
    if (el) {
      // Mientras la nueva vista descarga, la actual sigue visible: nunca se enseña un marco vacío ni se cambia a medias.
      if (!el.complete) {
        await new Promise<void>((r) => {
          el.addEventListener('load', () => r(), { once: true })
          el.addEventListener('error', () => r(), { once: true })
        })
      }
      if (t !== ticket.current) return
      if (el.naturalWidth === 0) return setWant(shown.current) // no cargó: se queda la vista actual y el botón lo refleja
      await el.decode?.().catch(() => undefined) // lista para pintar: evita un fotograma sin imagen en el cruce
    }
    if (t !== ticket.current) return
    shown.current = s
    setView(s)
  }

  return (
    <section
      id={`prenda-${garment.id}`}
      className={styles.sheet}
      aria-labelledby={titleId}
      style={{ '--panel': garment.theme.bg } as React.CSSProperties}
    >
      <p className={styles.kicker} data-enter>
        <span>
          Prenda {String(index).padStart(2, '0')} / {String(garments.length).padStart(2, '0')}
        </span>
        <span>{garment.type}</span>
      </p>

      <div className={styles.grid}>
        <div className={styles.figure}>
          <div className={styles.panel} data-enter="fade" data-mo-light>
            <div className={styles.stage} data-enter="product" data-parallax>
              {SIDES.filter((side) => mounted[side]).map((side) => {
                const img = garment.views[side]
                return (
                  <Image
                    key={side}
                    ref={(el) => {
                      imgs.current[side] = el
                    }}
                    className={styles.shot}
                    data-side={side}
                    data-active={view === side}
                    aria-hidden={view !== side || undefined}
                    src={img.src}
                    alt={`${garment.type} ${garment.name}, vista ${side === 'front' ? 'delantera' : 'posterior'} (mockup provisional)`}
                    width={img.width}
                    height={img.height}
                    sizes="(min-width: 900px) 46vw, 92vw"
                    loading={side === 'front' ? 'lazy' : 'eager'}
                    draggable={false}
                  />
                )
              })}
            </div>
          </div>
          <div className={styles.toggle} role="group" aria-label={`Vista de ${garment.name}`} data-enter style={idx(2)}>
            {SIDES.map((side) => (
              <button
                key={side}
                type="button"
                aria-pressed={want === side}
                onClick={() => choose(side)}
                onPointerEnter={() => warm(side)}
                onFocus={() => warm(side)}
                onTouchStart={() => warm(side)}
              >
                {side === 'front' ? 'Frente' : 'Espalda'}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.info}>
          <h2 id={titleId} className={styles.title} data-enter style={idx(1)}>
            {garment.name}
          </h2>

          <dl className={styles.specs}>
            <div className={styles.specsRow} data-enter style={idx(2)}>
              <div>
                <dt>Corte</dt>
                <dd>{garment.fit === 'Mesh' ? 'Mesh femenina' : garment.fit}</dd>
              </div>
              <div>
                <dt>Tela</dt>
                <dd>
                  <span className={styles.swatch} style={{ background: garment.fabric.color }} aria-hidden="true" />
                  {garment.fabric.name}
                </dd>
              </div>
            </div>
          </dl>

          <div className={styles.block} data-enter style={idx(3)}>
            <h3 className={styles.sub}>Estampado</h3>
            <dl className={styles.printList}>
              <div>
                <dt>Delantero</dt>
                <dd>{garment.print.front}</dd>
              </div>
              {garment.print.back && (
                <div>
                  <dt>Posterior</dt>
                  <dd>{garment.print.back}</dd>
                </div>
              )}
              {garment.print.sleeve && (
                <div>
                  <dt>Manga</dt>
                  <dd>MSTO (6 cm)</dd>
                </div>
              )}
            </dl>
          </div>

          <div className={styles.block} data-enter style={idx(4)}>
            <h3 className={styles.sub}>Detalles de confección</h3>
            <ul className={styles.details}>
              {garment.details.map((d, i) => (
                <li key={d} data-enter style={idx(i)}>
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <p className={styles.note} data-enter>
            {garment.pending?.map((p) => `${p} Por confirmar. `)}
            Composición, tallas, precio y disponibilidad: por confirmar por la marca. Mockup provisional de la ficha técnica; no es fotografía final.
          </p>
        </div>
      </div>

      {garment.aplique && (
        <div className={styles.gallery} data-enter>
          <h3 className={styles.sub}>Aplique de cuero</h3>
          <figure className={styles.aplique}>
            <div className={styles.thumb} data-mo-light>
              <Image src={garment.aplique.src} alt={garment.aplique.alt} width={garment.aplique.width} height={garment.aplique.height} sizes="(min-width: 900px) 32vw, 64vw" loading="lazy" draggable={false} />
            </div>
          </figure>
        </div>
      )}

      {garment.gallery && garment.gallery.length > 0 && (
        <div className={styles.gallery}>
          <h3 className={styles.sub} data-enter>
            De la ficha técnica
          </h3>
          <ul>
            {garment.gallery.map((img, i) => (
              <li key={img.src} data-enter="scale" style={idx(i % 3)}>
                <figure>
                  <div className={styles.thumb} data-mo-light>
                    <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width: 900px) 22vw, 44vw" loading="lazy" draggable={false} />
                  </div>
                  <figcaption>{img.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
