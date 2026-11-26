/**
 * V3.4.1 — Cloud layers for Proposal A: Luminous Pictorial Sky.
 *
 * Replaces V3.3's destructive blur+tint approach.
 * Source: Tiepolo «Asia» right half (Würzburg, CC BY-SA 4.0, Myriam Thyes).
 * Uses the right portion of the fresco (avoids Mercury), flipped horizontally.
 * Natural Tiepolo palette preserved: pink, blue-grey, cream, golden.
 *
 * Designed for multiply compositing on a warm cream/grey background (#d8d0c5).
 *
 * Output: public/editions-study/cloud-{1,2,3}.webp
 */
import sharp from 'sharp'
import fs from 'node:fs'

const RAW = 'assets-src/editions-study/raw'
const OUT = 'public/editions-study'
fs.mkdirSync(OUT, { recursive: true })

function vignetteSvg(w, h, cx, cy, r, strength) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="v" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="objectBoundingBox">
      <stop offset="0.3" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${strength}"/>
    </radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#v)"/>
  </svg>`)
}

// ═══ Cloud 1 (FAR) — Foundation: wide panoramic sky ═══
// Widest crop, most blurred, slowest CSS drift.
// Provides the base painted-sky texture and pink cloud bank.
{
  const W = 2000
  const src = sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract({ left: 1300, top: 0, width: 2540, height: Math.round(2560 * 0.42) })
    .flop()
    .resize(W)

  const { height: H } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

  await src
    .blur(5)
    .modulate({ brightness: 1.0, saturation: 0.9 })
    .composite([
      { input: vignetteSvg(W, H, 0.55, 0.45, 0.6, 0.2), blend: 'multiply' },
    ])
    .webp({ quality: 85 })
    .toFile(`${OUT}/cloud-1.webp`)

  const size = Math.round(fs.statSync(`${OUT}/cloud-1.webp`).size / 1024)
  console.log(`cloud-1 (far): ${W}×${H}, ${size} KB — sigma 5, natural palette`)
}

// ═══ Cloud 2 (MID) — Pink cloud mass transition ═══
// Tighter crop on the cloud-to-sky transition zone.
// Provides the main visible cloud volume.
{
  const W = 1800
  const src = sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract({ left: 1800, top: 0, width: 2040, height: Math.round(2560 * 0.40) })
    .flop()
    .resize(W)

  const { height: H } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

  await src
    .blur(4)
    .modulate({ brightness: 1.02, saturation: 0.92 })
    .composite([
      { input: vignetteSvg(W, H, 0.45, 0.48, 0.55, 0.15), blend: 'multiply' },
    ])
    .webp({ quality: 85 })
    .toFile(`${OUT}/cloud-2.webp`)

  const size = Math.round(fs.statSync(`${OUT}/cloud-2.webp`).size / 1024)
  console.log(`cloud-2 (mid): ${W}×${H}, ${size} KB — sigma 4, cloud-sky transition`)
}

// ═══ Cloud 3 (NEAR) — Close cloud texture + golden rays ═══
// Tightest crop on the sunbeam/cloud area. Most texture, least blur.
// Provides foreground depth and warm golden atmosphere.
{
  const W = 1600
  const src = sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract({ left: 2200, top: 0, width: 1640, height: Math.round(2560 * 0.38) })
    .flop()
    .resize(W)

  const { height: H } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

  await src
    .blur(3)
    .modulate({ brightness: 1.04, saturation: 0.88 })
    .composite([
      { input: vignetteSvg(W, H, 0.5, 0.42, 0.52, 0.18), blend: 'multiply' },
    ])
    .webp({ quality: 85 })
    .toFile(`${OUT}/cloud-3.webp`)

  const size = Math.round(fs.statSync(`${OUT}/cloud-3.webp`).size / 1024)
  console.log(`cloud-3 (near): ${W}×${H}, ${size} KB — sigma 3, most texture`)
}

console.log('\n✓ V3.4.1 cloud layers generated (Proposal A direction).')
