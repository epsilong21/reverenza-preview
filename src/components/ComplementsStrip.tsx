import Image from 'next/image'
import { complements } from '@/data/complements'
import styles from './ComplementsStrip.module.css'


/**
 * COMPLEMENTOS · las cuatro tablas de skate de MNFSTO — ART DEPT (modo presentación). Presentación sencilla y secundaria:
 * la ropa sigue siendo la protagonista y las tablas ya se vieron en la apertura. Solo datos documentados (nombre y texto impreso);
 * sin precios, fechas ni disponibilidad. La relación comercial con REVERENZA no está confirmada → no se afirma.
 */
export function ComplementsStrip() {
  return (
    <section id="complementos" className={styles.section} aria-labelledby="complementos-title">
      <p className={styles.eyebrow}>
        <span>Complementos</span>
      </p>
      <h2 id="complementos-title" className={styles.title}>
        Cuatro tablas de skate.
      </h2>
      <p className={styles.lede}>Material complementario de MNFSTO — ART DEPT. Imágenes provisionales de la marca.</p>
      <ul className={styles.list}>
        {complements.map((c) => (
          <li key={c.id}>
            <figure>
              <div className={styles.board}>
                <Image
                  src={c.image.src}
                  alt={`Tabla de skate ${c.name}: ${c.desc}`}
                  width={c.image.width}
                  height={c.image.height}
                  sizes="(min-width: 900px) 46vw, 92vw"
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <figcaption>
                <span className={styles.name}>{c.name}</span>
                <span className={styles.printed}>{c.printed}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
