import { garments } from '@/data/garments'
import styles from './RoomNav.module.css'

/**
 * Navegación al pie de cada prenda (modo presentación): anterior · catálogo · siguiente. Así nadie tiene que volver al inicio
 * para pasar de una prenda a otra. Server component: son enlaces ancla puros (sin JS).
 */
export function RoomNav({ garmentId }: { garmentId: string }) {
  const i = garments.findIndex((g) => g.id === garmentId)
  if (i < 0) return null
  const prev = garments[i - 1]
  const next = garments[i + 1]
  return (
    <nav className={styles.nav} data-enter aria-label={`Más prendas · después de ${garments[i].name}`}>
      {prev ? (
        <a href={`#prenda-${prev.id}`} className={styles.prev}>
          <span aria-hidden="true">←</span> {prev.name}
        </a>
      ) : (
        <span />
      )}
      <a href="#coleccion" className={styles.index}>
        Catálogo
      </a>
      {next ? (
        <a href={`#prenda-${next.id}`} className={styles.next}>
          {next.name} <span aria-hidden="true">→</span>
        </a>
      ) : (
        <a href="#complementos" className={styles.next}>
          Complementos <span aria-hidden="true">→</span>
        </a>
      )}
    </nav>
  )
}
