import styles from './Footer.module.css'

/** Cierre editorial. Los enlaces futuros (tienda, redes) se añaden en <ul> cuando existan; no se inventan. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.big} aria-hidden="true">
        MNFSTO
      </p>
      <div className={styles.row}>
        <p>MNFSTO — ART DEPT</p>
        <p>Drop 01 · Prototipo</p>
        {/* Espacio reservado para enlaces futuros (sin destinos inventados). */}
        <ul className={styles.links} aria-label="Enlaces (próximamente)" />
      </div>
    </footer>
  )
}
