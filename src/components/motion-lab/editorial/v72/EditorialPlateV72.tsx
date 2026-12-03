'use client'
import Image from 'next/image'
import { useState } from 'react'
import type { PlatePayload } from '@/lib/editorialPayload'
import styles from '../EditorialPlate.module.css'

/**
 * Lámina editorial V6.5, sin cambios visuales ni de texto, alimentada por una carga útil resuelta en el
 * build. No importa `garments` ni `editorialSystem`: así el JS público de esta ruta solo contiene las
 * prendas ya publicadas. Composición, luz, escala y tipografía siguen viniendo del sistema editorial.
 */

type Side = 'front' | 'back'

const COLLECTION_NAME = 'REVERENZA'

const VIEWS = [
  { id: 'front', label: 'Frente' },
  { id: 'back', label: 'Espalda' },
] as const

/** Pauta de cabecera, común a la lámina revelada y a la sellada. */
export function EditorialHeadV72({
  ordinal, total, state,
}: { ordinal: string; total: string; state: string }) {
  return (
    <header className={styles.head}>
      <span className={styles.headOrdinal}>
        <b>{ordinal}</b> / {total}
      </span>
      <span className={styles.headCollection}>{COLLECTION_NAME}</span>
      <span className={styles.headType}>{state}</span>
    </header>
  )
}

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

export function EditorialPlateV72({ plate, unlocked = false }: { plate: PlatePayload; unlocked?: boolean }) {
  const [side, setSide] = useState<Side>('front')

  const words = plate.name.toUpperCase().split(' ')
  const shot = plate.views[side]
  const artwork = plate.art[side]
  const printText = plate.print[side]

  return (
    <section
      id={`prenda-${plate.id}`}
      className={styles.plate}
      style={plate.vars}
      data-variant={plate.variant}
      data-type={plate.typeStyle}
      data-unlock={unlocked || undefined}
      aria-labelledby={`${plate.id}-title`}
    >
      <div className={styles.sheet}>
        <EditorialHeadV72 ordinal={plate.ordinal} total={plate.total} state={plate.type} />

        <div className={styles.body}>
          <div className={styles.stage}>
            <h2 id={`${plate.id}-title`} className={styles.title} data-words={words.length}>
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
                alt={`${plate.type} ${plate.name}, vista ${side === 'front' ? 'delantera' : 'posterior'} (mockup provisional)`}
                width={shot.width}
                height={shot.height}
                sizes="(min-width: 1040px) 46vw, 92vw"
                draggable={false}
              />
            </figure>

            <ViewSwitch side={side} onSide={setSide} name={plate.name} />
          </div>

          <aside className={styles.notes}>
            <section className={styles.note}>
              <h3 className={styles.noteLabel}>
                La obra
                <span className={styles.noteSide}>{side === 'front' ? 'Delantero' : 'Posterior'}</span>
              </h3>
              {plate.reference && <p className={styles.reference}>{plate.reference}</p>}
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
                    <span className={styles.swatch} style={{ background: plate.fabric.color }} aria-hidden="true" />
                    {plate.fabric.name}
                  </dd>
                </div>
                <div>
                  <dt>Corte</dt>
                  <dd>{plate.fit}</dd>
                </div>
              </dl>
              <ul className={styles.details}>
                {plate.details.map((d) => (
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
