// Recorta provisionalmente las 4 tablas de references/ → public/prototype/ (ASSETS DE PROTOTIPO, no finales).
import sharp from 'sharp'
const src = 'references/tablas-manifesto-referencia.png'
const meta = await sharp(src).metadata()
console.log(meta.width, meta.height)
const { width: W, height: H } = meta
// bandas aproximadas (fracción de alto) a partir de la composición
const s = W / 1070
const bands = {
  bacon: [90, 330],
  medusa: [395, 632],
  basquiat: [705, 950],
  blake: [1030, 1280],
}
for (const [id, [y0, y1]] of Object.entries(bands)) {
  const top = Math.round(y0 * s), h = Math.round((y1 - y0) * s)
  const buf = await sharp(src).extract({ left: 0, top, width: W, height: h }).toBuffer()
  await sharp(buf)
    .trim({ background: '#ffffff', threshold: 18 })
    .toFile(`public/prototype/${id}.png`)
  const m = await sharp(`public/prototype/${id}.png`).metadata()
  console.log(id, m.width, m.height)
}

// Máscara de esquinas redondeadas (recorte interior de 3 px para eliminar el borde blanco del papel) → fondo transparente, salida WebP.
const INSET = 6
for (const id of Object.keys(bands)) {
  const f = `public/prototype/${id}.png`
  const m = await sharp(f).metadata()
  const w = m.width - INSET * 2, h = m.height - INSET * 2
  const base = await sharp(f).extract({ left: INSET, top: INSET, width: w, height: h }).ensureAlpha().toBuffer()
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${h * 0.5}" ry="${h * 0.5}"/></svg>`)
  await sharp(base).composite([{ input: mask, blend: 'dest-in' }]).webp({ quality: 90 }).toFile(`public/prototype/${id}.webp`)
  const o = await sharp(`public/prototype/${id}.webp`).metadata()
  console.log(id, 'webp', o.width, o.height)
}

import { rmSync } from 'node:fs'
for (const id of Object.keys(bands)) rmSync(`public/prototype/${id}.png`, { force: true })
