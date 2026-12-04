import { EditorialLandingV80 } from '@/components/motion-lab/editorial/v80/EditorialLandingV80'

/**
 * REVERENZA V9.0 — LA LANDING.
 *
 * Consolidación sobre la base estable V7.3: apertura cinematográfica (V7.0), sistema editorial de las
 * ocho prendas (V6.5), protección de lanzamientos decidida en el build (V7.2) y la presentación sellada
 * «The Unrevealed» (V8.0) para las prendas todavía sin fecha.
 *
 * Hasta V8.0 esta ruta servía la landing V2.5 y la experiencia terminada vivía en `/motion-lab/…`: el
 * cliente aterrizaba en la versión vieja. Aquí la raíz ES el producto, en los dos modos de build
 * (`scheduled` y `presentation`): la compuerta de disponibilidad está dentro del propio componente.
 *
 * Las escenas de la coreografía V8.0 (jaula, sombras duras, campos planos) quedan FUERA: eran un
 * prototipo rechazado en revisión y no entran en la versión candidata.
 */
export default function Home() {
  return <EditorialLandingV80 />
}
