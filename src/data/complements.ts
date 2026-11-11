/**
 * Material COMPLEMENTARIO de MNFSTO — ART DEPT: las 4 tablas de skate de la primera iteración.
 * ⚠ Su relación comercial con REVERENZA NO está confirmada: se muestran aparte, sin competir con las prendas.
 * ⚠ Imágenes = recortes provisionales de references/tablas-manifesto-referencia.png (scripts/crop-prototype.mjs).
 */
export interface Complement {
  id: string
  name: string
  kind: 'Tabla de skate'
  image: { src: string; width: number; height: number; prototype: true }
}

export const complements: Complement[] = [
  { id: 'medusa', name: 'Medusa', kind: 'Tabla de skate', image: { src: '/prototype/medusa.webp', width: 880, height: 212, prototype: true } },
  { id: 'bacon', name: 'Francis Bacon', kind: 'Tabla de skate', image: { src: '/prototype/bacon.webp', width: 846, height: 210, prototype: true } },
  { id: 'basquiat', name: 'Basquiat', kind: 'Tabla de skate', image: { src: '/prototype/basquiat.webp', width: 928, height: 221, prototype: true } },
  { id: 'blake', name: 'William Blake', kind: 'Tabla de skate', image: { src: '/prototype/blake.webp', width: 912, height: 225, prototype: true } },
]
