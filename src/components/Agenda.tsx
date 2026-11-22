'use client'
import { garments } from '@/data/garments'
import { useAllReveals } from '@/lib/useReveal'
import { Countdown } from './Countdown'
import styles from './Agenda.module.css'

/** Próximos lanzamientos: la siguiente revelación en grande + el resto ordenado por fecha. */
export function Agenda() {
  const reveals = useAllReveals(garments)
  const pending = garments
    .filter((g) => reveals[g.id].state !== 'revealed')
    .sort((a, b) => (reveals[a.id].revealAtMs ?? Infinity) - (reveals[b.id].revealAtMs ?? Infinity))
  const next = pending.find((g) => reveals[g.id].state === 'countdown')
  const rest = pending.filter((g) => g !== next)
  const nr = next ? reveals[next.id] : null

  return (
    <section id="proximas" className={styles.section} aria-labelledby="proximas-title">
      <p className={styles.eyebrow}>
        <span>02</span> Próximos lanzamientos
      </p>
      <h2 id="proximas-title" className={styles.title}>
        Lo que viene.
      </h2>

      {pending.length === 0 ? (
        <p className={styles.done}>Las nueve prendas ya están reveladas.</p>
      ) : (
        <div className={styles.grid}>
          {next && nr && nr.revealAtMs !== null && (
            <article className={styles.next} data-intense={nr.intense} aria-labelledby="next-title">
              <p className={styles.tag}>Siguiente revelación</p>
              <h3 id="next-title" className={styles.nextTitle}>
                {next.teaser}
              </h3>
              <Countdown remainingMs={nr.remainingMs} revealAtMs={nr.revealAtMs} intense={nr.intense} />
              <p className={styles.copy}>{nr.intense ? 'Menos de 48 horas.' : 'Una nueva pieza está por descubrirse.'}</p>
              <a className={styles.link} href={`#prenda-${next.id}`}>
                Ir a la sala
              </a>
            </article>
          )}
          <ul className={styles.list}>
            {rest.map((g) => {
              const r = reveals[g.id]
              return (
                <li key={g.id} className={styles.row}>
                  <a href={`#prenda-${g.id}`}>
                    <span className={styles.rowName}>{g.teaser}</span>
                    <span className={styles.rowStatus}>
                      {r.state === 'soon' ? 'Fecha por confirmar' : r.revealAtMs !== null ? <RowTime ms={r.remainingMs} at={r.revealAtMs} /> : null}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}

function RowTime({ ms, at }: { ms: number; at: number }) {
  const d = Math.floor(ms / 86400000)
  const h = Math.floor((ms % 86400000) / 3600000)
  return <time dateTime={new Date(at).toISOString()}>{d} d {h} h</time>
}
