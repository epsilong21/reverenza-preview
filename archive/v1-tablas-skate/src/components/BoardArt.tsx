import Image from 'next/image'
import type { Product } from '@/data/products'
import styles from './BoardArt.module.css'

/**
 * Tabla revelada = imagen real. Tabla no revelada = silueta CSS pura (NO descarga la imagen:
 * ocultar visualmente no es proteger el archivo; ver docs/limitaciones-desbloqueo.md).
 */
export function BoardArt({
  product,
  revealed,
  sizes,
  priority,
  label,
}: {
  product: Product
  revealed: boolean
  sizes: string
  priority?: boolean
  label?: string
}) {
  const { width, height, src } = product.image
  return (
    <div className={styles.board} style={{ aspectRatio: `${width} / ${height}` }} data-revealed={revealed}>
      {revealed ? (
        <Image
          src={src}
          alt={`Tabla ${product.name} — ${product.collection}${product.image.prototype ? ' (imagen de prototipo)' : ''}`}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={styles.img}
          draggable={false}
        />
      ) : (
        <div className={styles.silhouette} role="img" aria-label={`${product.teaser}: pieza aún oculta`}>
          <span className={styles.mark} aria-hidden="true">
            {label ?? product.teaser}
          </span>
        </div>
      )}
    </div>
  )
}
