/**
 * Lectura del catálogo SIN compilar, para los scripts de lanzamiento (V7.2).
 *
 * No importa `src/data/garments.ts` (usa alias de TypeScript): lo lee como texto y aísla el bloque de
 * cada prenda. Con eso basta para dos cosas: saber qué está autorizado a una fecha y reunir las cadenas
 * que pertenecen SOLO a las prendas reservadas, que son las que no pueden aparecer en el despliegue.
 */
import fs from 'node:fs'
import path from 'node:path'

/** Recorta el objeto `{ … }` que empieza en `from` contando llaves (ignorando las de cadenas). */
function blockAt(src, from) {
  let i = src.lastIndexOf('{', from)
  let depth = 0
  let quote = null
  for (let j = i; j < src.length; j++) {
    const c = src[j]
    if (quote) {
      if (c === '\\') { j++; continue }
      if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue }
    if (c === '{') depth++
    else if (c === '}') { depth--; if (depth === 0) return src.slice(i, j + 1) }
  }
  return ''
}

export function readCatalog(root) {
  const src = fs.readFileSync(path.join(root, 'src/data/garments.ts'), 'utf8')
  const out = []
  const re = /\bid:\s*'([a-z0-9-]+)',/g
  let m
  while ((m = re.exec(src))) {
    const block = blockAt(src, m.index)
    const order = Number((block.match(/\border:\s*(\d+)/) ?? [])[1])
    if (!Number.isFinite(order)) continue
    const rv = block.match(/\brevealAt:\s*(null|'([^']*)')/)
    out.push({
      id: m[1],
      order,
      revealAt: !rv || rv[1] === 'null' ? null : rv[2],
      imagesPending: /\bimagesPending:\s*true/.test(block),
      block,
    })
  }
  return out.filter((g) => !g.imagesPending && g.order <= 8).sort((a, b) => a.order - b.order)
}

/** Publicada = tiene fecha y esa fecha ya pasó en el instante del build. */
export function gateAt(catalog, nowIso) {
  const t = Date.parse(nowIso)
  return catalog.map((g) => ({
    ...g,
    released: g.revealAt !== null && Date.parse(g.revealAt) <= t,
  }))
}

const literals = (block) => {
  const out = new Set()
  for (const m of block.matchAll(/'((?:[^'\\]|\\.){3,})'/g)) out.add(m[1].replace(/\\'/g, "'"))
  for (const m of block.matchAll(/"((?:[^"\\]|\\.){3,})"/g)) out.add(m[1].replace(/\\"/g, '"'))
  return out
}

/**
 * Cadenas EXCLUSIVAS de las prendas reservadas: las que aparecen en su ficha y en ninguna publicada.
 * Una palabra compartida («Oversize», «Suiza») no delata nada; un nombre, una ruta de imagen, un texto
 * de estampa o un color de tema, sí.
 */
export function reservedTokens(gated, extra = {}) {
  const shared = new Set()
  for (const g of gated.filter((x) => x.released)) for (const s of literals(g.block)) shared.add(s)

  const tokens = new Map()
  for (const g of gated.filter((x) => !x.released)) {
    const own = new Set([g.id, ...literals(g.block), ...(extra[g.id] ?? [])])
    const only = [...own].filter((s) => s.length >= 4 && !shared.has(s))
    tokens.set(g.id, only.sort())
  }
  return tokens
}
