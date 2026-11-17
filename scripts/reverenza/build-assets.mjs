// Genera el lote de assets de REVERENZA a partir de la ficha técnica (references/FICHA*.pdf).
// PNG maestros → assets-src/reverenza/ (ignorado); WebP → public/reverenza/assets/; inventario (manifest) → scripts/reverenza/assets-manifest.json (NO en public/: cita el PDF y rutas locales y no debe publicarse).
// Requiere (sin guardarse en package.json): npm i --no-save mupdf   · sharp ya es dependencia del proyecto.
// Uso: node scripts/reverenza/build-assets.mjs
// Fidelidad: solo extrae, recorta, encuadra y escala. Los píxeles de color no se modifican; el fondo se quita con
// la MÁSCARA SUAVE que el propio PDF trae por imagen (no hay relleno por color ni IA).
import sharp from 'sharp'
import fs from 'node:fs'
import { findPdf, openFicha, rgbaPng } from './lib.mjs'
import { GARMENTS, CANVAS, MARGIN, MAX_UPSCALE } from './garments.mjs'

const OUT = 'public/reverenza/assets' // solo WebP (se publica)
const MANIFEST = 'scripts/reverenza/assets-manifest.json' // inventario interno: fuera de public/
const MASTERS = 'assets-src/reverenza' // PNG maestros: fuera de public/ e ignorados por Git
const pdf = findPdf()
const { pages } = openFicha(pdf)
const manifest = { source: pdf.split('/').pop(), canvas: CANVAS, mastersDir: `${MASTERS}/<prenda>/*.png (local, no publicado)`, garments: {} }

/** Recorta al bbox de píxeles con alfa > t y deja a 0 las motas casi transparentes. */
async function trimAlpha(png, t = 12) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  let x0 = W, y0 = H, x1 = -1, y1 = -1
  for (let i = 0; i < W * H; i++) {
    if (data[i * 4 + 3] <= t) { data[i * 4 + 3] = 0; continue }
    const x = i % W, y = (i / W) | 0
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1
  const buf = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h }).png().toBuffer()
  return { buf, w, h }
}

const kb = (f) => Math.round(fs.statSync(f).size / 1024)

async function save(buf, base, lossy = 88, webMaxW = 0) {
  // base = '<slug>/<nombre>': el PNG maestro va a MASTERS y el WebP a OUT
  await sharp(buf).png({ compressionLevel: 9, effort: 6 }).toFile(`${MASTERS}/${base}.png`)
  // WebP web: opcionalmente acotado en ancho (los parches/marquillas se muestran a ~250 px; el PNG maestro conserva todo)
  const web = webMaxW ? sharp(buf).resize({ width: webMaxW, withoutEnlargement: true, kernel: 'lanczos3' }) : sharp(buf)
  await web.webp({ quality: lossy, alphaQuality: 90, effort: 6 }).toFile(`${OUT}/${base}.webp`)
  const m = await sharp(`${OUT}/${base}.webp`).metadata()
  return { w: m.width, h: m.height, pngKB: kb(`${MASTERS}/${base}.png`), webpKB: kb(`${OUT}/${base}.webp`) }
}

for (const g of GARMENTS) {
  for (const r of [OUT, MASTERS]) {
    fs.rmSync(`${r}/${g.slug}`, { recursive: true, force: true })
    fs.mkdirSync(`${r}/${g.slug}`, { recursive: true })
  }
  const pg = pages[g.page - 1]
  const rec = { name: g.name, source: `Página ${g.page} de la ficha`, views: {}, details: [] }
  const trimmed = {}

  // Frente / espalda: recorte al alfa y encuadre "contain" en lienzo uniforme (mismo método en ambas vistas).
  for (const side of ['front', 'back']) {
    const m = pg.find((x) => x.i === g[side])
    const t = await trimAlpha(await rgbaPng(m))
    trimmed[side] = t
    const fit = Math.min((CANVAS.w * (1 - 2 * MARGIN)) / t.w, (CANVAS.h * (1 - 2 * MARGIN)) / t.h)
    const scale = Math.min(fit, MAX_UPSCALE)
    const w = Math.round(t.w * scale), h = Math.round(t.h * scale)
    const body = await sharp(t.buf).resize(w, h, { kernel: 'lanczos3' }).png().toBuffer()
    // Versión ajustada al recorte (sin lienzo), para componentes que dimensionan por proporción
    const trimInfo = await save(body, `${g.slug}/${side}-trim`)
    const canvas = await sharp({ create: { width: CANVAS.w, height: CANVAS.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: body, left: Math.round((CANVAS.w - w) / 2), top: Math.round((CANVAS.h - h) / 2) }])
      .png().toBuffer()
    const info = await save(canvas, `${g.slug}/${side}`)
    rec.views[side] = { ...info, trim: trimInfo, sourcePx: `${m.w}x${m.h}`, garmentSourcePx: `${t.w}x${t.h}`, scale: +scale.toFixed(2), upscaled: scale > 1, pdfPos: `p${g.page}-i${m.i} x${m.x} y${m.y}` }
  }

  // Detalles de la ficha (estampas, parches, etiquetas): píxeles originales, sin escalar.
  let n = 1
  for (const d of g.details) {
    const m = pg.find((x) => x.i === d.i)
    const f = `detail-${String(n).padStart(2, '0')}-${d.role}`
    const info = await save(await rgbaPng(m), `${g.slug}/${f}`, 92, d.role.startsWith('label-') ? 800 : 0)
    rec.details.push({ file: f, role: d.role, note: d.note ?? '', ...info, sourcePx: `${m.w}x${m.h}`, pdfPos: `p${g.page}-i${m.i} x${m.x} y${m.y}` })
    n++
  }

  // Recortes del propio mockup (región del frente/espalda ya extraído; sin escalar).
  for (const c of g.crops ?? []) {
    const t = trimmed[c.view]
    const left = Math.round(t.w * c.x), top = Math.round(t.h * c.y)
    const width = Math.min(t.w - left, Math.round(t.w * c.w)), height = Math.min(t.h - top, Math.round(t.h * c.h))
    const buf = await sharp(t.buf).extract({ left, top, width, height }).png().toBuffer()
    const f = `detail-${String(n).padStart(2, '0')}-${c.role}`
    const info = await save(buf, `${g.slug}/${f}`, 92)
    rec.details.push({ file: f, role: c.role, note: c.note, ...info, crop: `${c.view} x${c.x} y${c.y} w${c.w} h${c.h}` })
    n++
  }
  manifest.garments[g.slug] = rec
  console.log(g.slug, '2 vistas,', rec.details.length, 'detalles')
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2))

// Guardia: ningún PNG debe quedar bajo public/ (se copiaría a out/).
const stray = fs.readdirSync(OUT, { recursive: true }).filter((f) => String(f).endsWith('.png'))
if (stray.length) throw new Error(`PNG en public/: ${stray.join(', ')}`)
