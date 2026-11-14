import styles from './Nav.module.css'

export interface NavLink {
  href: string
  label: string
}

/** Enlaces de la landing V2.5. Otras rutas (p. ej. el flujo experimental) pasan los suyos. */
const DEFAULT_LINKS: readonly NavLink[] = [
  { href: '#coleccion', label: 'Colección' },
  { href: '#prenda-blake-ancient', label: 'Prendas' },
  { href: '#proximas', label: 'Próximas' },
  { href: '#complementos', label: 'Complementos' },
]

/** Navegación fija mínima. mix-blend-mode: difference → legible sobre fondos claros y oscuros. */
/**
 * `tone` es opcional (solo lo usa el flujo experimental): sin él la Nav conserva el comportamiento de la landing V2.5 (mix-blend-mode: difference).
 * "dark" = sobre pintura/fondo oscuro (texto hueso); "light" = sobre papel (texto tinta + banda de papel que tapa lo que pasa por debajo).
 */
export function Nav({ links = DEFAULT_LINKS, tone }: { links?: readonly NavLink[]; tone?: 'dark' | 'light' }) {
  return (
    <header className={styles.nav} data-tone={tone}>
      <a href="#top" className={styles.brand} aria-label="MNFSTO — ART DEPT, volver al inicio">
        <span className={styles.word}>MNFSTO</span>
        <span className={styles.dept}>Art Dept</span>
      </a>
      <nav aria-label="Secciones">
        <ul className={styles.links}>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
