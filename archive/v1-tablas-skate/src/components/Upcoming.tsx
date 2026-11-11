'use client'
import type { Product } from '@/data/products'
import { useReveal } from '@/lib/useReveal'
import { BoardArt } from './BoardArt'
import { Countdown } from './Countdown'
import styles from './Upcoming.module.css'

function Piece({ product, number, flip }: { product: Product; number: number; flip: boolean }) {
  const r = useReveal(product)
  const revealed = r.state === 'revealed'
  return (
    <article
      className={`${styles.piece} ${flip ? styles.flip : ''}`}
      data-state={r.state}
      data-intense={r.intense}
      style={{ '--accent': product.theme.accent } as React.CSSProperties}
      aria-labelledby={`up-${product.id}`}
    >
      <div className={styles.board}>
        <BoardArt product={product} revealed={revealed} sizes="(min-width: 900px) 56vw, 92vw" />
      </div>
      <div className={styles.info}>
        <p className={styles.num}>Pieza {String(number).padStart(2, '0')}</p>
        <h3 id={`up-${product.id}`} className={styles.name}>
          {revealed ? product.name : r.state === 'soon' ? 'Próximamente' : 'Próxima revelación'}
        </h3>
        {revealed ? (
          <p className={styles.copy}>{product.tagline}</p>
        ) : r.state === 'countdown' && r.revealAtMs !== null ? (
          <>
            <Countdown remainingMs={r.remainingMs} revealAtMs={r.revealAtMs} intense={r.intense} />
            <p className={styles.copy}>
              {r.intense ? 'Menos de 48 horas. Regresa cuando termine la cuenta.' : 'Una nueva pieza está por descubrirse.'}
            </p>
          </>
        ) : (
          <p className={styles.copy}>Fecha por confirmar. Una nueva pieza está por descubrirse.</p>
        )}
      </div>
    </article>
  )
}

/** Piezas restantes del drop (todas menos la que ya tiene sala propia). */
export function Upcoming({ items, firstNumber }: { items: Product[]; firstNumber: number }) {
  return (
    <section id="proximas" className={styles.section} aria-labelledby="proximas-title">
      <header className={styles.head}>
        <p className={styles.eyebrow}>
          <span>02</span> Próximas revelaciones
        </p>
        <h2 id="proximas-title" className={styles.title}>
          Lo que viene.
        </h2>
      </header>
      <div className={styles.list}>
        {items.map((p, i) => (
          <Piece key={p.id} product={p} number={firstNumber + i} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  )
}
