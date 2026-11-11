/**
 * Configuración CENTRAL de productos del drop. Añadir un lanzamiento = añadir un objeto aquí.
 *
 * ⚠ FECHAS DE DEMOSTRACIÓN: no son oficiales. Sustituir antes de publicar.
 * ⚠ IMÁGENES DE PROTOTIPO: recortes provisionales de references/tablas-manifesto-referencia.png.
 *   Reemplazar por los archivos originales (ver docs/recursos-y-permisos.md).
 */
export interface ProductTheme {
  bg: string
  fg: string
  accent: string
}

export interface Product {
  id: string
  /** Orden de revelación del drop (no el orden del brief). */
  order: number
  name: string
  collection: string
  /** Texto neutro mientras la pieza no está revelada. */
  teaser: string
  /** Línea editorial corta; copy provisional. */
  tagline: string
  image: { src: string; width: number; height: number; prototype: boolean }
  /** ISO 8601 con zona horaria. null = fecha por confirmar ("Próximamente"). */
  revealAt: string | null
  theme: ProductTheme
  /** Enlace comercial opcional (no hay ninguno todavía). */
  href?: string
}

export const COLLECTION = 'MNFSTO — ART DEPT · DROP 01'

export const products: Product[] = [
  {
    id: 'medusa',
    order: 1,
    name: 'Medusa',
    collection: COLLECTION,
    teaser: 'Pieza 01',
    tagline: 'Rojo sobre negro. El grito, congelado.',
    image: { src: '/prototype/medusa.webp', width: 880, height: 212, prototype: true },
    revealAt: '2026-11-01T00:00:00Z', // DEMO (ya pasada → revelada)
    theme: { bg: '#0b0909', fg: '#efe8da', accent: '#b3141c' },
  },
  {
    id: 'bacon',
    order: 2,
    name: 'Francis Bacon',
    collection: COLLECTION,
    teaser: 'Pieza 02',
    tagline: 'Carne, ámbar y crema.',
    image: { src: '/prototype/bacon.webp', width: 846, height: 210, prototype: true },
    revealAt: '2026-11-12T19:00:00Z', // DEMO (≤ 48 h respecto al 10-nov-2026)
    theme: { bg: '#f3ead0', fg: '#1a1410', accent: '#8a2f10' },
  },
  {
    id: 'basquiat',
    order: 3,
    name: 'Basquiat',
    collection: COLLECTION,
    teaser: 'Pieza 03',
    tagline: 'Coronas sobre pared.',
    image: { src: '/prototype/basquiat.webp', width: 928, height: 221, prototype: true },
    revealAt: '2026-11-18T19:00:00Z', // DEMO (varios días)
    theme: { bg: '#dcc4a2', fg: '#141010', accent: '#c1892a' },
  },
  {
    id: 'blake',
    order: 4,
    name: 'William Blake',
    collection: COLLECTION,
    teaser: 'Pieza 04',
    tagline: 'Oro y brasa.',
    image: { src: '/prototype/blake.webp', width: 912, height: 225, prototype: true },
    revealAt: null, // fecha por confirmar → "Próximamente"
    theme: { bg: '#0d0905', fg: '#e8d7b0', accent: '#d39a2a' },
  },
]

export const productById = (id: string) => products.find((p) => p.id === id)
