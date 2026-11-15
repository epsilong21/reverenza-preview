import { IS_PRESENTATION } from '@/lib/mode'
/**
 * CRUCIFIXION V1.4 — contenido de las vistas (datos, sin presentación).
 * Todo texto sale de la ficha técnica (`garments.ts`, `docs/reverenza-fichas.md`) o de lo que dice la propia estampa/etiqueta.
 * Los encuadres de cámara viven en el CSS (`[data-view='…']`), no aquí.
 */
const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const A = `${BP}/reverenza/assets/crucifixion`

export type Face = 'front' | 'back'
export type ViewId = 'front' | 'marquilla' | 'back' | 'cuero' | 'obra'

export interface MacroImage {
  src: string
  width: number
  height: number
  alt: string
}

export interface View {
  id: ViewId
  face: Face
  /** Etiqueta corta del control. */
  label: string
  /** Título editorial de la vista. */
  title: string
  /** Texto de la ficha (o de la estampa) que explica lo que se ve. */
  note: string
  /** Imagen de la ficha a escala natural (detalle real), si la vista es un acercamiento a un insumo. */
  macro?: MacroImage
  /** Punto del acercamiento, en % de la prenda (para la señalización sobre la prenda). */
  spot?: { x: number; y: number }
}

export const FACES: Record<Face, { src: string; width: number; height: number; alt: string }> = {
  front: { src: `${A}/front-trim.webp`, width: 1280, height: 1380, alt: 'Camiseta Crucifixion color crudo, vista frontal (mockup provisional de la ficha técnica)' },
  back: { src: `${A}/back-trim.webp`, width: 1288, height: 1354, alt: 'Camiseta Crucifixion color crudo, vista trasera con la obra de Francis Bacon (mockup provisional de la ficha técnica)' },
}

export const VIEWS: readonly View[] = [
  {
    id: 'front',
    face: 'front',
    label: 'Frente',
    title: 'Frente',
    note: 'Texto degradé en semialta y demás detalles en plano. En la manga, MSTO (6 cm).',
  },
  {
    id: 'marquilla',
    face: 'front',
    label: 'Marquilla',
    title: 'Marquilla delantera',
    note: 'Marquilla delantera negra (parche). Insumo de la ficha: «Stylish streetwear by MANIFESTO».',
    spot: { x: 50, y: 6.8 },
    macro: {
      src: `${BP}/crucifixion-v14/macro-tag.webp`, // V1.5: maestro de la ficha a 1400 px (el publicado tenía 800)
      width: 1400,
      height: 841,
      alt: 'Marquilla delantera negra con el texto «Stylish streetwear by MANIFESTO» (imagen de la ficha técnica)',
    },
  },
  {
    id: 'back',
    face: 'back',
    label: 'Espalda',
    title: 'Espalda',
    note: 'Texto negro sólido en semialta; números en desgastado; obra en plano.',
  },
  {
    id: 'cuero',
    face: 'back',
    label: 'Cuero',
    title: 'Aplique en cuero',
    note: 'Aplique en cuero negro trasero. Insumo de la ficha: «MANIFESTO Art Dept.».',
    spot: { x: 51, y: 9.6 },
    macro: {
      src: `${BP}/crucifixion-v14/macro-leather.webp`,
      width: 1400,
      height: 933,
      alt: 'Aplique de cuero negro con el texto «MANIFESTO Art Dept.» (imagen de la ficha técnica)',
    },
  },
  {
    id: 'obra',
    face: 'back',
    label: 'La obra',
    title: 'Crucifixion · Francis Bacon · 1933',
    note: 'Lo que dice la propia estampa. La obra va en plano; los números, en desgastado.',
    spot: { x: 50, y: 52 },
  },
]

export const VIEW_BY_ID = Object.fromEntries(VIEWS.map((v) => [v.id, v])) as Record<ViewId, View>

/** Cada cara tiene su propia lista de detalles (acercamientos). */
export const DETAILS: Record<Face, readonly ViewId[]> = {
  front: ['marquilla'],
  back: ['cuero', 'obra'],
}

/** Regreso a la colección: la sala de Crucifixion dentro del flujo experimental. */
/** En modo presentación la landing vive en `/`; en modo programado, en el flujo experimental. Siempre se vuelve a la lámina de la prenda. */
export const BACK_TO_COLLECTION = IS_PRESENTATION ? '/#prenda-crucifixion' : '/motion-lab/reverenza-flow#prenda-crucifixion'
