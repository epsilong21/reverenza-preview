'use client'
import Image from 'next/image'
import { useState } from 'react'
import { COLLECTION_NAME, type Garment } from '@/data/garments'
import { editorialVars, numbering, specOf } from './editorialSystem'
import styles from './EditorialPlate.module.css'

type Side = 'front' | 'back'

const VIEWS = [
  { id: 'front', label: 'Frente' },
  { id: 'back', label: 'Espalda' },
] as const

/** Pauta de cabecera, común a la lámina revelada y a la sellada. */
export function EditorialHead({ garment, state }: { garment: Garment; state?: string }) {
  const { ordinal, total } = numbering(garment)
  return (
    <header className={styles.head}>
      <span className={styles.headOrdinal}>
        <b>{ordinal}</b> / {total}
      </span>
      <span className={styles.headCollection}>{COLLECTION_NAME}</span>
      <span className={styles.headType}>{state ?? garment.type}</span>
    </header>
  )
}

/** Control de vista: dos rótulos sobre una pauta con un trazo de acento que se desplaza. */
function ViewSwitch({ side, onSide, name }: { side: Side; onSide: (s: Side) => void; name: string }) {
  return (
    <div
      className={styles.views}
      role="group"
      aria-label={`Vista de ${name}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault()
          onSide('back')
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault()
          onSide('front')
        }
      }}
    >
      <span className={styles.viewsLabel} aria-hidden="true">
        Vista
      </span>
      <div className={styles.viewsTrack} data-side={side}>
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={styles.view}
            aria-pressed={side === v.id}
            onClick={() => onSide(v.id)}
          >
            {v.label}
          </button>
        ))}
        <span className={styles.viewsMark} aria-hidden="true" />
      </div>
    </div>
  )
}

/**
 * Lámina editorial de una prenda revelada — sistema V6.5.
 *
 * Una sola arquitectura para las ocho prendas: la composición (`overture | portrait | mirror | frieze`),
 * el tratamiento del masthead, la luz y la escala salen de `editorialSystem.ts`. El producto manda
 * (jerarquía producto → nombre → obra → detalles → acciones) y la ficha técnica se lee entera.
 *
 * Sin sticky, sin scrub y sin GSAP: no toca la apertura ni los timelines cinematográficos.
 */
export function EditorialPlate({ garment, unlocked = false }: { garment: Garment; unlocked?: boolean }) {
  const [side, setSide] = useState<Side>('front')
  const spec = specOf(garment)

  const words = garment.name.toUpperCase().split(' ')
  const shot = garment.views[side]
  const artwork = spec.art[side]
  const printText = side === 'front' ? garment.print.front : (garment.print.back ?? garment.print.front)
  const details = garment.print.sleeve
    ? [...garment.details, 'Estampado en manga (MSTO)']
    : garment.details

  return (
    <section
      id={`prenda-${garment.id}`}
      className={styles.plate}
      style={editorialVars(garment, spec)}
      data-variant={spec.variant}
      data-type={spec.type}
      data-unlock={unlocked || undefined}
      aria-labelledby={`${garment.id}-title`}
    >
      <div className={styles.sheet}>
        <EditorialHead garment={garment} />

        <div className={styles.body}>
          <div className={styles.stage}>
            <h2 id={`${garment.id}-title`} className={styles.title} data-words={words.length}>
              {words.map((w) => (
                <span key={w} className={styles.titleLine}>
                  {w}
                </span>
              ))}
            </h2>

            <figure className={styles.figure}>
              <Image
                key={side}
                className={styles.shot}
                src={shot.src}
                alt={`${garment.type} ${garment.name}, vista ${side === 'front' ? 'delantera' : 'posterior'} (mockup provisional)`}
                width={shot.width}
                height={shot.height}
                sizes="(min-width: 1040px) 46vw, 92vw"
                draggable={false}
              />
            </figure>

            <ViewSwitch side={side} onSide={setSide} name={garment.name} />
          </div>

          <aside className={styles.notes}>
            <section className={styles.note}>
              <h3 className={styles.noteLabel}>
                La obra
                <span className={styles.noteSide}>{side === 'front' ? 'Delantero' : 'Posterior'}</span>
              </h3>
              {spec.reference && <p className={styles.reference}>{spec.reference}</p>}
              <div className={styles.obra} data-art={artwork ? 'true' : 'false'}>
                {artwork && (
                  <figure className={styles.artwork}>
                    <Image
                      src={artwork.src}
                      alt={artwork.alt}
                      width={artwork.width}
                      height={artwork.height}
                      sizes="(min-width: 1040px) 12vw, 44vw"
                      loading="lazy"
                      draggable={false}
                    />
                  </figure>
                )}
                <div className={styles.obraText}>
                  <p className={styles.noteBody}>{printText}</p>
                  {artwork && <p className={styles.noteCaption}>{artwork.caption}</p>}
                </div>
              </div>
            </section>

            <section className={styles.note}>
              <h3 className={styles.noteLabel}>La prenda</h3>
              <dl className={styles.specs}>
                <div>
                  <dt>Tela</dt>
                  <dd>
                    <span className={styles.swatch} style={{ background: garment.fabric.color }} aria-hidden="true" />
                    {garment.fabric.name}
                  </dd>
                </div>
                <div>
                  <dt>Corte</dt>
                  <dd>{garment.fit}</dd>
                </div>
              </dl>
              <ul className={styles.details}>
                {details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className={styles.noteFoot}>
                Mockup provisional de la ficha técnica; no es fotografía final. Composición, tallas, precio y
                disponibilidad: por confirmar por la marca.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </section>
  )
}
