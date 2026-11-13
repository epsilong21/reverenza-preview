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
// V1.2: el primer plano (fg-a) es opaco a partir de las figuras (fila ≥ .64: ninguna figura queda translúcida) y el cielo lleva un
// PARCHE de nubes (sky-a-fill) que tapa las figuras duplicadas del fondo: así fondo y primer plano pueden moverse a distinta velocidad
// sin que aparezcan figuras gemelas.
const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
const FG_RAMP = [0.595, 0.64] // alfa del primer plano: 0 → 1 (las figuras más altas empiezan en la fila .64)
const FILL_RAMP = [0.55, 0.63] // alfa del parche sobre el cielo: va por delante del primer plano
{
  const W = 2400
  const img = sharp(`${RAW}/tiepolo-asia.jpg`).resize(W)
  const { height } = await img.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info)
  await webp(img.clone(), 70).toFile(`${OUT}/sky-a.webp`)

  // primer plano (cornisa y figuras): MISMA imagen y mismas dimensiones que el cielo → alineación exacta con object-fit en cualquier encuadre
  const full = sharp(`${RAW}/tiepolo-asia.jpg`).resize(W)
  const stops = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => `<stop offset="${(FG_RAMP[0] + (FG_RAMP[1] - FG_RAMP[0]) * t).toFixed(4)}" stop-color="#000" stop-opacity="${smooth(0, 1, t).toFixed(3)}"/>`).join('')
  const fg = await mask(
    full,
    W,
    height,
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs><rect width="${W}" height="${height}" fill="url(#g)"/>`,
  )
  await webp(fg, 72).toFile(`${OUT}/fg-a.webp`)

  // parche de nubes: reflejo (muy desenfocado) de las nubes que hay justo encima del grupo de figuras, con grano; sin detalle ni figuras reconocibles
  const blurred = await sharp(`${RAW}/tiepolo-asia.jpg`).resize(W).removeAlpha().blur(26).raw().toBuffer()
  const axis = Math.round(FILL_RAMP[0] * height)
  let seed = 7; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const buf = Buffer.alloc(W * height * 4)
  for (let y = 0; y < height; y++) {
    const a = smooth(FILL_RAMP[0], FILL_RAMP[1], y / height), shade = 1 - 0.1 * Math.min(1, Math.max(0, (y / height - 0.6) / 0.4))
    const sy = Math.max(0, y <= axis ? y : 2 * axis - y)
    for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = (sy * W + x) * 3, n = (rnd() - 0.5) * 8
      for (let c = 0; c < 3; c++) buf[i + c] = Math.max(0, Math.min(255, blurred[j + c] * shade + n))
      buf[i + 3] = Math.round(a * 255) }
  }
  await webp(sharp(buf, { raw: { width: W, height, channels: 4 } }).blur(1.1), 72).toFile(`${OUT}/sky-a-fill.webp`)
  console.log('sky-a', W, height)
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
