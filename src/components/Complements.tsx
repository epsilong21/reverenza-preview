import { complements } from '@/data/complements'
import { BoardArt } from './BoardArt'
import styles from './Complements.module.css'

/**
 * Material complementario de MNFSTO — ART DEPT (tablas de skate). Sección secundaria: no compite con las
 * prendas y NO afirma que formen parte comercial de REVERENZA (relación sin confirmar).
 */
export function Complements() {
  return (
    <section id="complementos" className={styles.section} aria-labelledby="complementos-title">
      <p className={styles.eyebrow}>
        <span>03</span> Complementos
      </p>
      <h2 id="complementos-title" className={styles.title}>
        MNFSTO — ART DEPT
      </h2>
      <p className={styles.lede}>Tablas de skate de la marca. Material complementario.</p>
      <ul className={styles.grid}>
        {complements.map((c, i) => (
          <li key={c.id} className={styles.item} style={{ '--r': i % 2 === 0 ? '-1.2deg' : '1.2deg' } as React.CSSProperties}>
            <figure>
              <BoardArt item={c} sizes="(min-width: 900px) 40vw, 92vw" />
              <figcaption>
                <span>{c.name}</span>
                <span>{c.kind}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className={styles.proto}>Imágenes de prototipo · recursos provisionales</p>
    </section>
  )
}
