/**
 * Sistema editorial V6.5 — configuración ÚNICA de la colección para la ruta `/motion-lab/reverenza-v61/`.
 *
 * Una sola arquitectura (EditorialPlate + EditorialSealed) y las diferencias entre prendas viven aquí:
 * variante compositiva, tratamiento del masthead, luz de estudio, escala del producto y qué recorte de la
 * ficha acompaña a cada cara. Extender la colección = añadir una entrada, sin tocar los componentes.
 *
 * Nada de lo que hay aquí inventa datos: todas las imágenes, pies y referencias salen de `garments.ts`
 * (ficha técnica) y de lo que la propia estampa dice.
 */
import { garments, type Garment } from '@/data/garments'

/**
 * Las ocho prendas anunciadas de REVERENZA.
 *
 * `garments` tiene NUEVE entradas: la novena (`tanktop-negro`, orden 9) está en el inventario con la ficha,
 * el mockup y las imágenes pendientes de entrega (`imagesPending`), por lo que no se publica. De ahí venía
 * el "08 / 09" de la lámina V6.3/V6.4: el denominador salía de `garments.length`. Aquí el total se deriva
 * de la colección realmente presentada (8) y el numerador de `garment.order`, no del índice del array.
 * No se elimina ninguna pieza del inventario.
 */
export const COLLECTION: readonly Garment[] = garments.filter((g) => !g.imagesPending && g.order <= 8)
export const COLLECTION_TOTAL = COLLECTION.length

/** Recorte de la ficha que acompaña a una cara. Mismos campos en `gallery` y en `plate.details`. */
export interface EditorialArt {
  src: string
  width: number
  height: number
  alt: string
  caption: string
}

export type EditorialVariant = 'overture' | 'portrait' | 'mirror' | 'frieze'

export interface EditorialSpec {
  /** Composición de la lámina en escritorio. En móvil todas caen a una columna. */
  variant: EditorialVariant
  /** Masthead en Bodoni: cursiva (firma de la colección) o redonda con más aire. */
  type: 'italic' | 'roman'
  /** Foco de luz de estudio: posición y fuerza en el lienzo de la lámina (escritorio). */
  light: { x: number; y: number; size: number; strength: number; tint: 'white' | 'accent' }
  /** Alto máximo de la prenda en escritorio (px). El producto nunca baja de 600. */
  scale: number
  /** Recorte de la ficha por cara. Se omite la cara que no tiene estampa documentada. */
  art: { front?: EditorialArt; back?: EditorialArt }
  /** Referencia artística verificada (ficha o texto de la propia estampa). */
  reference?: string
}

const byId = (id: string): Garment => {
  const g = garments.find((x) => x.id === id)
  if (!g) throw new Error(`editorialSystem: prenda desconocida "${id}"`)
  return g
}

/** Imagen de `gallery` (pie y alt de la ficha). */
const gal = (id: string, i: number): EditorialArt => {
  const im = byId(id).gallery?.[i]
  if (!im) throw new Error(`editorialSystem: ${id} no tiene gallery[${i}]`)
  return { src: im.src, width: im.width, height: im.height, alt: im.alt, caption: im.caption }
}

/** Detalle declarado en `presentation.plate.details` (lámina V2). */
const det = (id: string, side: 'front' | 'back'): EditorialArt => {
  const d = byId(id).presentation.plate?.details?.[side]
  if (!d) throw new Error(`editorialSystem: ${id} no tiene plate.details.${side}`)
  return { src: d.src, width: d.width, height: d.height, alt: d.alt, caption: d.caption }
}

/** Obra declarada en `presentation.plate.art`; el pie es la referencia de la lámina. */
const plateArt = (id: string): EditorialArt => {
  const g = byId(id)
  const a = g.presentation.plate?.art
  if (!a) throw new Error(`editorialSystem: ${id} no tiene plate.art`)
  return {
    src: a.src,
    width: a.width,
    height: a.height,
    alt: `Obra estampada de ${g.name} (recorte de la ficha técnica)`,
    caption: g.presentation.plate?.caption ?? '',
  }
}

/**
 * Una entrada por prenda. El orden de las variantes evita dos láminas seguidas con la misma composición:
 * overture · mirror · frieze · portrait · frieze · portrait · overture · mirror.
 *
 * Los recortes se asignan solo a la cara que documenta la estampa: los apliques, parches y marquillas se
 * quedan en la lista de detalles de confección y no se presentan como "la obra".
 */
export const EDITORIAL_SPECS: Record<string, EditorialSpec> = {
  'blake-ancient': {
    variant: 'overture',
    type: 'italic',
    light: { x: 50, y: 40, size: 64, strength: 34, tint: 'white' },
    scale: 700,
    art: { back: det('blake-ancient', 'back') },
    reference: byId('blake-ancient').presentation.plate?.caption, // 'Blake · Ancient of Days · 1794'
  },
  crucifixion: {
    variant: 'mirror',
    type: 'italic',
    light: { x: 62, y: 46, size: 60, strength: 17, tint: 'accent' },
    scale: 620,
    art: { front: det('crucifixion', 'front') },
    reference: byId('crucifixion').presentation.plate?.caption, // Bacon · 1933 (texto de la estampa)
  },
  'head-of-christ': {
    variant: 'frieze',
    type: 'roman',
    light: { x: 50, y: 38, size: 58, strength: 30, tint: 'white' },
    scale: 660,
    art: { back: plateArt('head-of-christ') },
    reference: byId('head-of-christ').presentation.plate?.caption, // Guido Reni · 1640
  },
  'saint-peter': {
    variant: 'portrait',
    type: 'italic',
    light: { x: 36, y: 54, size: 58, strength: 30, tint: 'white' },
    scale: 620,
    art: { front: gal('saint-peter', 0), back: gal('saint-peter', 1) },
    // La estampa trasera lo dice: "PENITENT SAINT PETER · Jusepe de Ribera" (ver alt de la ficha).
    reference: 'Jusepe de Ribera · Penitent Saint Peter',
  },
  madonna: {
    variant: 'frieze',
    type: 'italic',
    light: { x: 50, y: 42, size: 66, strength: 19, tint: 'accent' },
    scale: 660,
    art: { front: gal('madonna', 1), back: gal('madonna', 0) },
    // Pie de la ficha: "Obra trasera · Dalí, La Madonna de Port Lligat".
    reference: 'Salvador Dalí · La Madonna de Port Lligat',
  },
  pedreria: {
    variant: 'portrait',
    type: 'roman',
    light: { x: 38, y: 52, size: 56, strength: 15, tint: 'accent' },
    scale: 620,
    art: { front: gal('pedreria', 1), back: gal('pedreria', 0) },
  },
  cortes: {
    variant: 'overture',
    type: 'roman',
    light: { x: 50, y: 44, size: 68, strength: 16, tint: 'accent' },
    scale: 640,
    art: { front: gal('cortes', 1), back: gal('cortes', 0) },
  },
  'mesh-negra': {
    variant: 'mirror',
    type: 'italic',
    light: { x: 60, y: 48, size: 58, strength: 28, tint: 'white' },
    scale: 620,
    art: {}, // la ficha solo trae el rubber en goma, que es un detalle de confección, no una estampa
  },
}

const FALLBACK: EditorialSpec = {
  variant: 'portrait',
  type: 'italic',
  light: { x: 44, y: 48, size: 58, strength: 24, tint: 'white' },
  scale: 620,
  art: {},
}

export const specOf = (garment: Garment): EditorialSpec => EDITORIAL_SPECS[garment.id] ?? FALLBACK

/** Variables de tema, luz y tipografía que consume el módulo CSS. */
export function editorialVars(garment: Garment, spec: EditorialSpec): React.CSSProperties {
  const words = garment.name.split(' ')
  return {
    '--bg': garment.theme.bg,
    '--fg': garment.theme.fg,
    '--accent': garment.theme.accent,
    '--light-x': `${spec.light.x}%`,
    '--light-y': `${spec.light.y}%`,
    '--light-size': `${spec.light.size}%`,
    '--light-strength': `${spec.light.strength}%`,
    '--light-tint': spec.light.tint === 'accent' ? 'var(--accent)' : '#fff',
    '--scale': `${spec.scale}px`,
    '--len': garment.name.length,
    '--word': Math.max(...words.map((w) => w.length)),
  } as React.CSSProperties
}

/** Numeración de la lámina: orden real de la prenda sobre el total publicado (8). */
export const numbering = (garment: Garment) => ({
  ordinal: String(garment.order).padStart(2, '0'),
  total: String(COLLECTION_TOTAL).padStart(2, '0'),
})
