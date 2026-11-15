import Link from 'next/link'
import { CREDIT } from './motion-lab/editions/credits'
import styles from './PresentationCredits.module.css'

/**
 * CRÉDITOS Y LICENCIAS (modo presentación). La vista previa es PÚBLICA: aquí se conservan las atribuciones obligatorias y se dice
 * claramente lo que sigue sin resolver. Texto completo y enlaces: /motion-lab/editions-study/creditos.
 */
export function PresentationCredits() {
  return (
    <section id="creditos" className={styles.section} aria-labelledby="creditos-title">
      <h2 id="creditos-title" className={styles.title}>
        Créditos y licencias
      </h2>
      <ul>
        <li>Apertura: {CREDIT}. Las fotografías de Tiepolo son CC BY-SA 4.0 y están modificadas (reescaladas, recortadas, con filtros y animadas); la lámina de Blake es de dominio público según Wikimedia Commons.</li>
        <li>Marca, mockups de las prendas y tablas: © MNFSTO — ART DEPT. No cubiertos por la licencia CC BY-SA.</li>
        <li>
          <strong>Derechos pendientes:</strong> algunas estampas y tablas reproducen o reinterpretan obras de terceros (Blake, Bacon, Guido Reni, Ribera,
          Dalí, Basquiat y otras). Esta vista previa no declara ni supone permisos de reproducción; deben resolverse antes de cualquier uso comercial.
        </li>
        <li>Esta página es una vista previa pública de trabajo. Contiene una marca de «no indexar», que no la hace privada ni confidencial.</li>
      </ul>
      <p>
        <Link href="/motion-lab/editions-study/creditos" prefetch={false}>
          Créditos completos, enlaces y modificaciones
        </Link>
      </p>
    </section>
  )
}
