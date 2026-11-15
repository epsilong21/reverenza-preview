const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Rutas de `public/` que usan los datos (garments.ts, complements.ts). */
const PUBLIC_ROOTS = ['/reverenza/', '/prototype/']

/**
 * `<Image unoptimized>` y las URL de CSS no anteponen el `basePath` a los src absolutos de `public/`. En GitHub Pages
 * (`/reverenza-preview`) eso rompía todas las imágenes que salen de los datos. En vez de repartir `${BP}` por cada componente,
 * se antepone UNA vez, al definir los datos: recorre el objeto y prefija las cadenas que apuntan a `public/`.
 * Sin `NEXT_PUBLIC_BASE_PATH` (local) devuelve el mismo objeto, sin copiar.
 */
export function withBase<T>(value: T): T {
  if (!BP) return value
  return walk(value) as T
}

function walk(v: unknown): unknown {
  if (typeof v === 'string') return PUBLIC_ROOTS.some((r) => v.startsWith(r)) ? BP + v : v
  if (Array.isArray(v)) return v.map(walk)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
  return v
}
