// Utilidades compartidas: lee las imágenes incrustadas de la ficha técnica con su máscara suave (alfa real).
import * as mupdf from 'mupdf'
import sharp from 'sharp'
import fs from 'node:fs'

export function findPdf(dir = 'references') {
  const f = fs.readdirSync(dir).find((n) => /^FICHA.*\.pdf$/i.test(n))
  if (!f) throw new Error(`No hay PDF "FICHA…" en ${dir}`)
  return `${dir}/${f}`
}

/** Devuelve, por página, la lista de imágenes con posición/tamaño en puntos y un `rgba()` (PNG con alfa de la máscara del PDF). */
export function openFicha(pdfPath = findPdf()) {
  const doc = mupdf.Document.openDocument(fs.readFileSync(pdfPath), 'application/pdf')
  const pages = []
  for (let p = 0; p < doc.countPages(); p++) {
    const imgs = []
    doc.loadPage(p).run(
      new mupdf.Device({
        fillImage(im, ctm) {
          imgs.push({ im, x: Math.round(ctm[4]), y: Math.round(ctm[5]), dw: Math.round(Math.hypot(ctm[0], ctm[1])), dh: Math.round(Math.hypot(ctm[2], ctm[3])), w: im.getWidth(), h: im.getHeight() })
        },
        fillImageMask() {},
      }),
      mupdf.Matrix.identity,
    )
    pages.push(imgs.map((m, i) => ({ ...m, i, hasMask: !!m.im.getMask() })))
  }
  return { doc, pages }
}

/** RGB del PDF + máscara suave como canal alfa → PNG RGBA (sin tocar los píxeles de color). */
export async function rgbaPng(m) {
  const { data, info } = await sharp(Buffer.from(m.im.toPixmap().asPNG())).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const mask = m.im.getMask()
  const out = Buffer.alloc(info.width * info.height * 4)
  const a = mask ? (await sharp(Buffer.from(mask.toPixmap().asPNG())).greyscale().raw().toBuffer()) : null
  for (let i = 0; i < info.width * info.height; i++) {
    out[i * 4] = data[i * 3]; out[i * 4 + 1] = data[i * 3 + 1]; out[i * 4 + 2] = data[i * 3 + 2]
    out[i * 4 + 3] = a ? a[i] : 255
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
}
