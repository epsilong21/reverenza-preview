import Link from 'next/link'
import { CREDIT } from '../editions/credits'
import styles from './FlowCredits.module.css'

/**
 * Atribución de las pinturas de la apertura. Debe poder leerse en la página aunque la escena (que ya la muestra en pie) quede atrás:
 * las fotografías de Tiepolo son CC BY-SA 4.0. Ver docs/editions-study.md y /motion-lab/editions-study/creditos.
 */
export function FlowCredits() {
  return (
    <aside className={styles.credits} aria-label="Créditos de las pinturas de la apertura">
      <p>
        Apertura: {CREDIT}.{' '}
        <Link href="/motion-lab/editions-study/creditos" prefetch={false}>
          Créditos y licencias
        </Link>
      </p>
    </aside>
  )
}
