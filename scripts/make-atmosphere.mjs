// Generates atmospheric cloud layers for the REVERENZA intro from Tiepolo frescoes.
// Source: Tiepolo «Asia» and «África y Europa» (CC BY-SA 4.0, Myriam Thyes).
// Output: public/editions-study/cloud-{1,2,3}.webp
// Usage: node scripts/make-atmosphere.mjs
import sharp from 'sharp'
import fs from 'node:fs'

const RAW = 'assets-src/editions-study/raw'
const OUT = 'public/editions-study'
fs.mkdirSync(OUT, { recursive: true })

const webp = (p, q = 70) => p.webp({ quality: q, effort: 5 })

/** Vignette: darkens edges via composited radial gradient SVG */
const vignette = (w, h, cx = 0.5, cy = 0.5, r = 0.52, strength = 0.85) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="v" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="objectBoundingBox">
      <stop offset="0.3" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${strength}"/>
    </radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#v)"/>
  </svg>`
  return Buffer.from(svg)
}

// 1. cloud-1.webp — FAR cloud layer (largest, most blurred, slowest drift)
// Source: full sky of Tiepolo Asia (top 50%), heavy blur dissolves all figures into atmospheric haze
{
  const W = 2000
  const src = sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract({ left: 0, top: 0, width: 3840, height: Math.round(2560 * 0.50) })
    .resize(W)

  const { height: H } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

  await webp(
    src
      .blur(22)
      .tint({ r: 210, g: 155, b: 105 })
      .modulate({ brightness: 0.5, saturation: 0.5 })
      .composite([{ input: vignette(W, H, 0.5, 0.45, 0.58, 0.82), blend: 'multiply' }]),
    65,
  ).toFile(`${OUT}/cloud-1.webp`)

  const size = Math.round(fs.statSync(`${OUT}/cloud-1.webp`).size / 1024)
  console.log(`cloud-1: ${W}×${H}, ${size} KB (far, Tiepolo Asia full sky, sigma 22)`)
}

// 2. cloud-2.webp — MID cloud layer (different texture from AE, medium blur)
// Source: Tiepolo Africa/Europe center sky — different cloud formations for variety
{
  const W = 1800
  const src = sharp(`${RAW}/tiepolo-ae.jpg`)
    .extract({ left: Math.round(3840 * 0.15), top: 0, width: Math.round(3840 * 0.65), height: Math.round(2560 * 0.45) })
    .resize(W)

  const { height: H } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

  await webp(
    src
      .blur(14)
      .tint({ r: 220, g: 165, b: 110 })
      .modulate({ brightness: 0.45, saturation: 0.45 })
      .composite([{ input: vignette(W, H, 0.45, 0.5, 0.52, 0.85), blend: 'multiply' }]),
    65,
  ).toFile(`${OUT}/cloud-2.webp`)

  const size = Math.round(fs.statSync(`${OUT}/cloud-2.webp`).size / 1024)
  console.log(`cloud-2: ${W}×${H}, ${size} KB (mid, Tiepolo AE center, sigma 14)`)
}

// 3. cloud-3.webp — NEAR cloud layer (most texture, closest to camera, most movement)
// Source: Tiepolo Asia left side — the large pink cloud bank, least blur to preserve cloud texture
{
  const W = 1600
  const src = sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract({ left: 0, top: Math.round(2560 * 0.05), width: Math.round(3840 * 0.55), height: Math.round(2560 * 0.42) })
    .resize(W)

  const { height: H } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

  await webp(
    src
      .blur(14)
      .tint({ r: 200, g: 145, b: 100 })
      .modulate({ brightness: 0.42, saturation: 0.45 })
      .composite([{ input: vignette(W, H, 0.55, 0.45, 0.5, 0.88), blend: 'multiply' }]),
    68,
  ).toFile(`${OUT}/cloud-3.webp`)

  const size = Math.round(fs.statSync(`${OUT}/cloud-3.webp`).size / 1024)
  console.log(`cloud-3: ${W}×${H}, ${size} KB (near, Tiepolo Asia left clouds, sigma 8)`)
}

console.log('\nAll atmosphere layers generated.')
