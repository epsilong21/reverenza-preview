import { BRAND, COLLECTION_NAME } from '@/data/garments'
import { IS_PRESENTATION } from '@/lib/mode'
import styles from './Footer.module.css'

/** Cierre editorial. Los enlaces futuros (tienda, redes) se añaden en <ul> cuando existan; no se inventan. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.big} aria-hidden="true">
        {COLLECTION_NAME}
      </p>
      <p className={styles.tagline}>
        <em>Ocho prendas. Una reverencia.</em>
      </p>
      <div className={styles.row}>
        <p>{BRAND}</p>
        <p>{IS_PRESENTATION ? 'Vista previa de presentación · imágenes provisionales' : 'Imágenes y precios por confirmar'}</p>
        {/* Espacio reservado para enlaces futuros (sin destinos inventados). */}
        <ul className={styles.links} aria-label="Enlaces (próximamente)" />
      </div>
    </footer>
  )
}
