// Prepara las capas pictóricas de /motion-lab/editions-study a partir de fotografías de frescos de Tiepolo (CC BY-SA 4.0, Myriam Thyes)
// y una lámina de Blake (dominio público). Originales en assets-src/editions-study/raw, ignorado por Git. Ver CREDITS en docs/editions-study.md.
// Salida: public/editions-study/*.webp
// Uso: node scripts/make-editions-study.mjs
import sharp from 'sharp'
import fs from 'node:fs'

const RAW = 'assets-src/editions-study/raw'
const OUT = 'public/editions-study'
fs.mkdirSync(OUT, { recursive: true })

const webp = (p, q = 72) => p.webp({ quality: q, effort: 5 })

/** máscara alfa en degradado (SVG) aplicada sobre una imagen: dest-in */
const mask = async (img, w, h, svgInner) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${svgInner}</svg>`
  return img.ensureAlpha().composite([{ input: Buffer.from(svg), blend: 'dest-in' }])
}

// 1) Cielo A — Tiepolo, «Asia» (Residencia de Würzburg): cielo + banda de figuras en la cornisa
{
  const W = 2400
  const img = sharp(`${RAW}/tiepolo-asia.jpg`).resize(W)
  const { height } = await img.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info)
  await webp(img.clone(), 70).toFile(`${OUT}/sky-a.webp`)

  // primer plano (cornisa y figuras): MISMA imagen y mismas dimensiones que el cielo, con la mitad superior transparente → alineación exacta con object-fit en cualquier encuadre
  const full = sharp(`${RAW}/tiepolo-asia.jpg`).resize(W)
  const fg = await mask(
    full,
    W,
    height,
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="1"/></linearGradient></defs><rect width="${W}" height="${height}" fill="url(#g)"/>`,
  )
  await webp(fg, 72).toFile(`${OUT}/fg-a.webp`)
  console.log('sky-a', W, height, )
}

// 2) Cielo B — Tiepolo, «África y Europa»
{
  const W = 2400
  const img = sharp(`${RAW}/tiepolo-ae.jpg`).resize(W)
  await webp(img, 70).toFile(`${OUT}/sky-b.webp`)
}

// 3) Orbe — Blake, frontispiece de «Europe a Prophecy» (el Anciano de los Días con el compás). Recorte con borde difuminado en radial.
{
  const meta = await sharp(`${RAW}/blake-europe.jpg`).metadata()
  const left = Math.round(meta.width * 0.07)
  const top = Math.round(meta.height * 0.09)
  const w = Math.round(meta.width * 0.86)
  const h = Math.round(meta.height * 0.83)
  const OW = 900
  const oh = Math.round((OW * h) / w)
  const crop = sharp(`${RAW}/blake-europe.jpg`).extract({ left, top, width: w, height: h }).resize(OW, oh)
  const orb = await mask(
    crop,
    OW,
    oh,
    `<defs><radialGradient id="r" cx=".5" cy=".47" r=".5"><stop offset=".42" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><rect width="${OW}" height="${oh}" fill="url(#r)"/>`,
  )
  await webp(orb, 72).toFile(`${OUT}/orb.webp`)
  console.log('orb', OW, oh)
}

for (const f of fs.readdirSync(OUT)) console.log(f, Math.round(fs.statSync(`${OUT}/${f}`).size / 1024) + ' KB')
