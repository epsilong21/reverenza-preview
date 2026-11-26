/**
 * V3.6 — Extract abstract atmospheric masses with alpha transparency.
 *
 * Source: Tiepolo «Asia» and «África y Europa» (Würzburg, CC BY-SA 4.0).
 * Heavy blur (σ 14-22) dissolves figurative content into abstract color masses.
 * These serve as movable atmospheric elements for the cloud motion lab.
 *
 * Output: public/cloud-lab/  (WebP with alpha)
 * Usage: node scripts/segment-clouds-v36.mjs
 */
import sharp from 'sharp'
import fs from 'node:fs'

const RAW = 'assets-src/editions-study/raw'
const OUT = 'public/cloud-lab'
fs.mkdirSync(OUT, { recursive: true })

function radialMask(w, h, cx = 0.5, cy = 0.5, rx = 0.48, ry = 0.48, innerStop = 0.3) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="m" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"
      gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="white" stop-opacity="1"/>
      <stop offset="${innerStop}" stop-color="white" stop-opacity="1"/>
      <stop offset="0.75" stop-color="white" stop-opacity="0.5"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#m)"/>
  </svg>`)
}

function organicMask(w, h, blobs) {
  const defs = blobs.map((b, i) =>
    `<radialGradient id="b${i}" cx="${b.cx}" cy="${b.cy}" r="${b.r}" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="white" stop-opacity="${b.opacity ?? 1}"/>
      <stop offset="${b.inner ?? 0.5}" stop-color="white" stop-opacity="${b.opacity ?? 1}"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>`
  ).join('\n')
  const rects = blobs.map((b, i) =>
    `<rect width="${w}" height="${h}" fill="url(#b${i})"/>`
  ).join('\n')
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>${defs}</defs>
    ${rects}
  </svg>`)
}

async function extractCloud(opts) {
  const { name, source, crop, outW, blur, mask, modulate } = opts

  let pipeline = sharp(`${RAW}/${source}`)
    .extract(crop)

  if (opts.flop) pipeline = pipeline.flop()
  pipeline = pipeline.resize(outW)

  if (blur) pipeline = pipeline.blur(blur)
  if (opts.linear) pipeline = pipeline.linear(opts.linear[0], opts.linear[1])
  if (modulate) pipeline = pipeline.modulate(modulate)

  const { data, info } = await pipeline
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width: W, height: H } = info

  const maskBuf = await sharp(mask(W, H))
    .resize(W, H)
    .ensureAlpha()
    .extractChannel(0)
    .raw()
    .toBuffer()

  const out = Buffer.alloc(data.length)
  for (let i = 0; i < W * H; i++) {
    const pi = i * 4
    out[pi]     = data[pi]
    out[pi + 1] = data[pi + 1]
    out[pi + 2] = data[pi + 2]
    out[pi + 3] = Math.round((data[pi + 3] / 255) * (maskBuf[i] / 255) * 255)
  }

  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 85, effort: 5 })
    .toFile(`${OUT}/${name}.webp`)

  const size = Math.round(fs.statSync(`${OUT}/${name}.webp`).size / 1024)
  console.log(`${name}: ${W}×${H}, ${size} KB`)
}

// ═══ Tiepolo Asia: 3840×2560 ═══
// Heavy blur dissolves all figurative content into abstract atmospheric masses.
// Saturation reduced to 0.5-0.65 to neutralize flesh tones.

// FAR-1: Wide atmospheric haze — upper center sky band (least figures)
await extractCloud({
  name: 'far-1',
  source: 'tiepolo-asia.jpg',
  crop: { left: 800, top: 0, width: 2400, height: 500 },
  outW: 1100,
  blur: 22,
  modulate: { brightness: 1.12, saturation: 0.5 },
  mask: (w, h) => radialMask(w, h, 0.5, 0.5, 0.52, 0.5, 0.15),
})

// FAR-2: Distant golden-pink haze — top-right sun/cloud zone (lighter figures dissolve better)
await extractCloud({
  name: 'far-2',
  source: 'tiepolo-asia.jpg',
  crop: { left: 2700, top: 0, width: 1140, height: 600 },
  flop: true,
  outW: 900,
  blur: 24,
  linear: [0.5, 110],
  modulate: { brightness: 1.1, saturation: 0.45 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.45, cy: 0.5, r: 0.5, inner: 0.2, opacity: 1 },
    { cx: 0.75, cy: 0.35, r: 0.3, inner: 0.15, opacity: 0.7 },
  ]),
})

// MID-1: Pink atmospheric mass — far-left edge only (avoids Mercury at x>600)
await extractCloud({
  name: 'mid-1',
  source: 'tiepolo-asia.jpg',
  crop: { left: 0, top: 0, width: 600, height: 900 },
  outW: 700,
  blur: 22,
  linear: [0.55, 100],
  modulate: { brightness: 1.08, saturation: 0.5 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.45, r: 0.5, inner: 0.25, opacity: 1 },
    { cx: 0.3, cy: 0.65, r: 0.35, inner: 0.2, opacity: 0.85 },
    { cx: 0.7, cy: 0.3, r: 0.25, inner: 0.1, opacity: 0.6 },
  ]),
})

// MID-2: Warm cream mass — cream cloud band, contrast compressed
await extractCloud({
  name: 'mid-2',
  source: 'tiepolo-asia.jpg',
  crop: { left: 1200, top: 700, width: 1600, height: 500 },
  flop: true,
  outW: 800,
  blur: 24,
  linear: [0.5, 115],
  modulate: { brightness: 1.1, saturation: 0.45 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.5, r: 0.5, inner: 0.2, opacity: 1 },
    { cx: 0.3, cy: 0.6, r: 0.3, inner: 0.15, opacity: 0.8 },
  ]),
})

// NEAR-1: Dense warm mass — cream cloud band, heavily abstracted
await extractCloud({
  name: 'near-1',
  source: 'tiepolo-asia.jpg',
  crop: { left: 500, top: 700, width: 2200, height: 600 },
  outW: 900,
  blur: 22,
  modulate: { brightness: 1.1, saturation: 0.5 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.45, r: 0.5, inner: 0.25, opacity: 1 },
    { cx: 0.25, cy: 0.55, r: 0.3, inner: 0.15, opacity: 0.85 },
    { cx: 0.78, cy: 0.4, r: 0.25, inner: 0.1, opacity: 0.7 },
  ]),
})

// NEAR-2: Rose atmospheric fragment — from Africa/Europe
await extractCloud({
  name: 'near-2',
  source: 'tiepolo-ae.jpg',
  crop: { left: 300, top: 0, width: 1800, height: 600 },
  outW: 900,
  blur: 20,
  modulate: { brightness: 1.08, saturation: 0.55 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.5, r: 0.5, inner: 0.2, opacity: 1 },
    { cx: 0.3, cy: 0.4, r: 0.3, inner: 0.15, opacity: 0.8 },
    { cx: 0.72, cy: 0.55, r: 0.28, inner: 0.12, opacity: 0.7 },
  ]),
})

// Sky base — heavily blurred background gradient
{
  const W = 1920, H = 1080
  await sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract({ left: 800, top: 0, width: 2800, height: 600 })
    .resize(W, H, { fit: 'cover' })
    .blur(35)
    .modulate({ brightness: 1.15, saturation: 0.45 })
    .webp({ quality: 72 })
    .toFile(`${OUT}/sky-base.webp`)

  const size = Math.round(fs.statSync(`${OUT}/sky-base.webp`).size / 1024)
  console.log(`sky-base: ${W}×${H}, ${size} KB`)
}

console.log('\n✓ V3.6 atmospheric masses generated.')
