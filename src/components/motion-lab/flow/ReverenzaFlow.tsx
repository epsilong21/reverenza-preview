'use client'
import { CinematicOpening } from '../../CinematicOpening'
import { Threshold } from './Threshold'
import styles from './ReverenzaFlow.module.css'

/**
 * Apertura cinematográfica: scroll guiado (1100 svh) con intro atmosférica,
 * las 9 prendas y cierre con tablas. Luego el umbral hacia el catálogo.
 */
export function ReverenzaFlow() {
  return (
    <div id="top" className={styles.flow}>
      <CinematicOpening cta={{ href: '#coleccion', label: 'Descubrir la colección' }} />
      <Threshold />
    </div>
  )
}
