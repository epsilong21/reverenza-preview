'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { garmentById } from '@/data/garments'
import { Countdown } from '@/components/Countdown'
import { useReveal } from '@/lib/useReveal'
import { BACK_TO_COLLECTION } from './content'
import styles from './HeadOfChrist.module.css'

const HOC = (() => {
  const g = garmentById('head-of-christ')
  if (!g) throw new Error('Head of Christ V1.6: falta la prenda «head-of-christ» en garments.ts')
  return g
})()

/**
 * La escena (y con ella todas las imágenes de la prenda) se carga SOLO cuando Head of Christ figura como revelada:
 *  - `ssr: false` → el HTML exportado nunca contiene la prenda (ni su nombre en el metadato: ver page.tsx);
 *  - el chunk se pide únicamente tras comprobar el estado real (mismo reloj y misma fecha que el catálogo);
 *  - mientras esté sellada se muestra el texto neutro (`teaser`) y el contador real, sin nombre ni imagen.
 * ⚠ Es ocultación en la interfaz, no protección del archivo: los ficheros siguen en `public/` (docs/limitaciones-desbloqueo.md).
 */
const Stage = dynamic(() => import('./HeadOfChristStage').then((m) => m.HeadOfChristStage), {
  ssr: false,
  loading: () => <div className={styles.shell} aria-hidden="true" />,
})

export function HeadOfChristGate() {
  const r = useReveal(HOC)

  if (r.state === 'revealed') return <Stage />

  return (
    <main className={styles.sealed}>
      <p className={styles.sealedKicker}>REVERENZA · {HOC.teaser}</p>
      <h1 className={styles.sealedTitle}>{r.state === 'countdown' ? 'Todavía sellada.' : 'Próximamente.'}</h1>
      {r.state === 'countdown' ? (
        <div className={styles.sealedCount}>
          <Countdown remainingMs={r.remainingMs} revealAtMs={r.revealAtMs as number} intense={r.intense} />
        </div>
      ) : (
        <p className={styles.sealedNote}>Fecha por confirmar.</p>
      )}
      <Link href={BACK_TO_COLLECTION} prefetch={false} className={styles.sealedBack}>
        ← Volver a la colección
      </Link>
    </main>
  )
}
