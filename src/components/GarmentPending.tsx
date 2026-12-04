import { garments, type Garment, OFFICIAL_TOTAL } from '@/data/garments'
import styles from './GarmentPending.module.css'

export function GarmentPending({ garment }: { garment: Garment }) {
  const index = garments.findIndex((g) => g.id === garment.id) + 1
  const titleId = `${garment.id}-title`

  return (
    <section
      id={`prenda-${garment.id}`}
      className={styles.section}
      aria-labelledby={titleId}
    >
      <p className={styles.kicker}>
        <span>Prenda {String(index).padStart(2, '0')} / {String(OFFICIAL_TOTAL).padStart(2, '0')}</span>
        <span>{garment.type}</span>
      </p>
      <h2 id={titleId} className={styles.title}>{garment.name}</h2>
      <p className={styles.note}>
        {garment.pending?.map((p, i) => <span key={i}>{p} </span>)}
      </p>
    </section>
  )
}
