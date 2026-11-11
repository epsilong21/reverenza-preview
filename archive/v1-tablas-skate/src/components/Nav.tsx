import styles from './Nav.module.css'

/** Navegación fija mínima. mix-blend-mode: difference → legible sobre fondos claros y oscuros. */
export function Nav() {
  return (
    <header className={styles.nav}>
      <a href="#top" className={styles.brand} aria-label="MNFSTO — ART DEPT, volver al inicio">
        <span className={styles.word}>MNFSTO</span>
        <span className={styles.dept}>Art Dept</span>
      </a>
      <nav aria-label="Secciones">
        <ul className={styles.links}>
          <li>
            <a href="#drop">El drop</a>
          </li>
          <li>
            <a href="#pieza-medusa">Pieza 01</a>
          </li>
          <li>
            <a href="#proximas">Próximas</a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
