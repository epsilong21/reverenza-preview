// Extrae los mockups (delantero / posterior / obra) de la ficha técnica de REVERENZA.
// Requiere: npm i --no-save mupdf   ·   Uso: node scripts/extract-reverenza.mjs <ruta-al-pdf>
// ⚠ Salida = material PROVISIONAL (mockups del PDF), no fotografía final de producto.
import * as mupdf from 'mupdf'
import sharp from 'sharp'
import fs from 'node:fs'

const pdf = process.argv[2]
if (!pdf) throw new Error('Uso: node scripts/extract-reverenza.mjs <pdf>')
// Quita el fondo blanco opaco de los mockups (relleno desde los bordes) y suaviza el borde.
async function removeWhite(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const px = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
  const bg = new Uint8Array(W * H)
  const stack = []
  const push = (i) => { if (!bg[i] && px(i) >= 244) { bg[i] = 1; stack.push(i) } }
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x) }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1) }
  while (stack.length) {
    const i = stack.pop(), x = i % W, y = (i / W) | 0
    if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (y > 0) push(i - W); if (y < H - 1) push(i + W)
  }
  for (let i = 0; i < W * H; i++) {
    if (bg[i]) { data[i * 4 + 3] = 0; continue }
    const x = i % W, y = (i / W) | 0
    const edge = (x > 0 && bg[i - 1]) || (x < W - 1 && bg[i + 1]) || (y > 0 && bg[i - W]) || (y < H - 1 && bg[i + W])
    if (edge) data[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (250 - px(i)) / 80)))
  }
  return sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer()
}

const slugs = ['blake-ancient', 'crucifixion', 'head-of-christ', 'saint-peter', 'madonna', 'pedreria', 'cortes', 'mesh-negra']
const outDir = 'public/reverenza'
fs.mkdirSync(outDir, { recursive: true })
const doc = mupdf.Document.openDocument(fs.readFileSync(pdf), 'application/pdf')
const report = {}

for (let i = 0; i < doc.countPages(); i++) {
  const page = doc.loadPage(i)
  const imgs = []
  page.run(
    new mupdf.Device({
      fillImage(image, ctm) {
        imgs.push({ image, w: image.getWidth(), h: image.getHeight(), x: ctm[4], dw: Math.hypot(ctm[0], ctm[1]), dh: Math.hypot(ctm[2], ctm[3]) })
      },
      fillImageMask() {},
    }),
    mupdf.Matrix.identity,
  )
  const big = imgs.filter((m) => m.w >= 900 && m.dw >= 300).sort((a, b) => a.x - b.x)
  const [front, back] = big.filter((m) => m.x < 1100)
  const art = imgs.filter((m) => m.x >= 1200 && m.w >= 400 && m.h >= 500).sort((a, b) => b.w * b.h - a.w * a.h)[0]
  const slug = slugs[i]
  report[slug] = { front: !!front, back: !!back, art: !!art, n: imgs.length }
  for (const [name, m] of [['front', front], ['back', back], ['art', art]]) {
    if (!m) continue
    const png = m.image.toPixmap().asPNG()
    let buf = Buffer.from(png)
    if (name !== 'art') buf = await removeWhite(buf)
    let s = sharp(buf).ensureAlpha()
    if (name !== 'art') s = sharp(await s.trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png().toBuffer())
    const meta = await s.clone().resize({ height: name === 'art' ? 900 : 1300, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 95 }).toFile(`${outDir}/${slug}-${name}.webp`)
    report[slug][name] = `${meta.width}x${meta.height}`
  }
}
console.log(JSON.stringify(report, null, 1))
