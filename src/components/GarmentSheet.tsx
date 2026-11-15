'use client'
import Image from 'next/image'
import { useState } from 'react'
import { garments, type Garment } from '@/data/garments'
import styles from './GarmentSheet.module.css'

/**
 * Presentación SENCILLA de una prenda (modo presentación): para las prendas que aún no tienen experiencia artística propia.
 * Sin sticky ni scrub: nombre, frente/espalda, datos de la ficha y las imágenes de la propia ficha. Una sola estructura, variada por datos
 * (`garments.ts`). No inventa nada: lo que la ficha no dice se omite o se marca «por confirmar».
 * Las imágenes se piden con `loading="lazy"` y la vista inactiva está `hidden` → el navegador no pide la espalda hasta que se elige.
 */
export function GarmentSheet({ garment }: { garment: Garment }) {
  const [view, setView] = useState<'front' | 'back'>('front')
  const index = garments.findIndex((g) => g.id === garment.id) + 1
  const titleId = `${garment.id}-title`

  return (
    <section
      id={`prenda-${garment.id}`}
      className={styles.sheet}
      aria-labelledby={titleId}
      style={{ '--panel': garment.theme.bg } as React.CSSProperties}
    >
      <p className={styles.kicker}>
        <span>
          Prenda {String(index).padStart(2, '0')} / {String(garments.length).padStart(2, '0')}
        </span>
        <span>{garment.type}</span>
      </p>

      <div className={styles.grid}>
        <div className={styles.figure}>
          <div className={styles.panel}>
            {(['front', 'back'] as const).map((side) => {
              const img = garment.views[side]
              return (
                <Image
                  key={side}
                  className={styles.shot}
                  hidden={view !== side}
                  src={img.src}
                  alt={`${garment.type} ${garment.name}, vista ${side === 'front' ? 'delantera' : 'posterior'} (mockup provisional)`}
                  width={img.width}
                  height={img.height}
                  sizes="(min-width: 900px) 46vw, 92vw"
                  loading="lazy"
                  draggable={false}
                />
              )
            })}
          </div>
          <div className={styles.toggle} role="group" aria-label={`Vista de ${garment.name}`}>
            <button type="button" aria-pressed={view === 'front'} onClick={() => setView('front')}>
              Frente
            </button>
            <button type="button" aria-pressed={view === 'back'} onClick={() => setView('back')}>
              Espalda
            </button>
          </div>
        </div>

        <div className={styles.info}>
          <h2 id={titleId} className={styles.title}>
            {garment.name}
          </h2>

          <dl className={styles.facts}>
            <div>
              <dt>Corte</dt>
              <dd>{garment.fit === 'Mesh' ? 'Mesh femenina' : garment.fit}</dd>
            </div>
            <div>
              <dt>Tela y color</dt>
              <dd>
                <span className={styles.swatch} style={{ background: garment.fabric.color }} aria-hidden="true" />
                {garment.fabric.name}
              </dd>
            </div>
            <div className={styles.wide}>
              <dt>Estampado</dt>
              <dd>
                <span className={styles.side}>Delantero</span> {garment.print.front}
                {garment.print.back && (
                  <>
                    <br />
                    <span className={styles.side}>Posterior</span> {garment.print.back}
                  </>
                )}
                {garment.print.sleeve && (
                  <>
                    <br />
                    <span className={styles.side}>Manga</span> MSTO (6 cm)
                  </>
                )}
              </dd>
            </div>
          </dl>

          <h3 className={styles.sub}>Detalles de confección</h3>
          <ul className={styles.details}>
            {garment.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>

          <p className={styles.note}>
            {garment.pending?.map((p) => `${p} Por confirmar. `)}
            Composición, tallas, precio y disponibilidad: por confirmar por la marca. Mockup provisional de la ficha técnica; no es fotografía final.
          </p>
        </div>
      </div>

      {garment.gallery && garment.gallery.length > 0 && (
        <div className={styles.gallery}>
          <h3 className={styles.sub}>De la ficha técnica</h3>
          <ul>
            {garment.gallery.map((img) => (
              <li key={img.src}>
                <figure>
                  <div className={styles.thumb}>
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
