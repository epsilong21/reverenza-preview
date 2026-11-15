/**
 * Material COMPLEMENTARIO de MNFSTO — ART DEPT: las 4 tablas de skate de la primera iteración.
 * ⚠ Su relación comercial con REVERENZA NO está confirmada: se muestran aparte, sin competir con las prendas.
 * ⚠ Imágenes = recortes provisionales de references/tablas-manifesto-referencia.png (scripts/crop-prototype.mjs),
 *   ~850–930 px de largo: no se muestran por encima de ese tamaño.
 * ⚠ Sin precios, disponibilidad ni fechas: no existen datos para las tablas.
 */
import { withBase } from '@/lib/publicPath'

export interface Complement {
  id: string
  name: string
  kind: 'Tabla de skate'
  image: { src: string; width: number; height: number; prototype: true }
  /** Texto que la propia tabla lleva impreso (no se inventa nada). */
  printed: string
  /** Descripción visual neutra, provisional. */
  desc: string
  /** Prenda de REVERENZA que estampa la misma obra (según el texto impreso en ambas). Solo enlace informativo. */
  sameArtAs?: { id: string; label: string }
}

export const complements: Complement[] = withBase([
  {
    id: 'medusa', name: 'Medusa', kind: 'Tabla de skate',
    image: { src: '/prototype/medusa.webp', width: 880, height: 212, prototype: true },
    printed: 'MNFSTO · firma manuscrita',
    desc: 'Rostro de gorgona sobre fondo oscuro; MNFSTO en rojo y una firma manuscrita en blanco.',
  },
  {
    id: 'bacon', name: 'Francis Bacon', kind: 'Tabla de skate',
    image: { src: '/prototype/bacon.webp', width: 846, height: 210, prototype: true },
    printed: 'Crucifixion · 1933 · Francis Bacon',
    desc: 'MNFSTO ART DEPT en negro sobre fondo crema; figuras de brazos abiertos en tonos rojizos.',
    sameArtAs: { id: 'crucifixion', label: 'Prenda II · Crucifixion' },
  },
  {
    id: 'basquiat', name: 'Basquiat', kind: 'Tabla de skate',
    image: { src: '/prototype/basquiat.webp', width: 928, height: 221, prototype: true },
    printed: 'Jean-Michel Basquiat',
    desc: 'Dos criaturas coronadas, una a cada lado, sobre un fondo de trazos y grafitis color arena.',
  },
  {
    id: 'blake', name: 'William Blake', kind: 'Tabla de skate',
    image: { src: '/prototype/blake.webp', width: 912, height: 225, prototype: true },
    printed: 'Blake Ancient of Days · 1794',
    desc: 'MNFSTO en gótica y 1794 en rojo; la figura de la obra se repite a ambos lados sobre fondo negro.',
    sameArtAs: { id: 'blake-ancient', label: 'Prenda I · Blake Ancient' },
  },
])
