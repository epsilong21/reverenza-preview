import Image from 'next/image'
import type { Complement } from '@/data/complements'
import styles from './BoardArt.module.css'

/** Tabla de skate (material complementario). Imagen real; las tablas actuales son recortes de prototipo. */
export function BoardArt({ item, sizes }: { item: Complement; sizes: string }) {
  const { width, height, src } = item.image
  return (
    <div className={styles.board} style={{ aspectRatio: `${width} / ${height}` }}>
      <Image
        src={src}
        alt={`${item.kind} ${item.name} — MNFSTO ART DEPT (imagen de prototipo)`}
        width={width}
        height={height}
        sizes={sizes}
        className={styles.img}
        draggable={false}
      />
    </div>
  )
}
