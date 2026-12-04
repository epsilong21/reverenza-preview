import { BRAND, COLLECTION_NAME, garments, OFFICIAL_TOTAL } from '@/data/garments'
import styles from './CollectionInfo.module.css'

const FIT_LABEL: Record<string, string> = { Oversize: 'oversize', Regular: 'regular', Mesh: 'mesh femenina' }

/**
 * INFORMACIÓN DE LA COLECCIÓN (modo presentación). Todo sale de la ficha técnica a través de `garments.ts`:
 * cortes y telas se cuentan sobre los datos, no se escriben a mano. Lo que la ficha no dice o la marca debe confirmar va en «Por confirmar».
 * No hay precios, fechas de lanzamiento, stock ni canales de compra: no existen datos confirmados.
 */
export function CollectionInfo() {
  const fits = Object.entries(
    garments.reduce<Record<string, number>>((acc, g) => ({ ...acc, [g.fit]: (acc[g.fit] ?? 0) + 1 }), {}),
  )
  const fabrics = [...new Set(garments.map((g) => g.fabric.name))]
  const pending = garments.flatMap((g) => (g.pending ?? []).map((p) => `${g.name}: ${p}`))

  return (
    <section id="informacion" className={styles.section} aria-labelledby="informacion-title">
      <p className={styles.eyebrow}>
        <span>Sobre la colección</span>
      </p>
      <h2 id="informacion-title" className={styles.title}>
        {BRAND}
      </h2>
      <p className={styles.lede}>
        {COLLECTION_NAME} reúne {OFFICIAL_TOTAL} prendas de MANIFESTO: camisetas y una mesh femenina, con estampados que citan obras de arte. Cada ficha
        técnica indica su corte, tela, estampado y detalles de confección.
      </p>

      <dl className={styles.facts}>
        <div>
          <dt>Prendas</dt>
          <dd>{OFFICIAL_TOTAL}</dd>
        </div>
        <div>
          <dt>Cortes</dt>
          <dd>{fits.map(([fit, n]) => `${n} ${FIT_LABEL[fit] ?? fit}`).join(' · ')}</dd>
        </div>
        <div>
          <dt>Telas</dt>
          <dd>{fabrics.join(' · ')}</dd>
        </div>
        <div>
          <dt>Hecho en</dt>
          <dd>Colombia</dd>
        </div>
      </dl>

      <div className={styles.pending}>
        <h3>Por confirmar por la marca</h3>
        <ul>
          <li>Composición de cada prenda.</li>
          <li>Tallas, precios, disponibilidad y fecha de lanzamiento.</li>
          <li>Fotografía final: las imágenes actuales son mockups de la ficha técnica.</li>
          <li>Derechos de reproducción de las obras estampadas (ver créditos).</li>
          <li>Si las cuatro tablas de skate forman parte comercial de la colección.</li>
          {pending.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
