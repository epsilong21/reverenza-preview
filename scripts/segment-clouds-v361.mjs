/**
 * V3.6.1 — Segment pictorial cloud masses from V3.5 generated skies.
 *
 * Source: Propuesta A — Cielo pictórico luminoso (AI-generated baroque sky).
 * Preserves brushwork and pictorial quality: NO heavy blur (σ 18-24).
 * Organic alpha masks via SVG radial gradients for natural edge falloff.
 * Gentle mask feathering (σ 3) smooths alpha transitions without touching RGB.
 *
 * Output: public/cloud-lab/  (WebP with alpha)
 * Usage: node scripts/segment-clouds-v361.mjs
 */
import sharp from 'sharp'
import fs from 'node:fs'

const SRC = 'assets-src/reverenza-v35-clouds'
const OUT = 'public/cloud-lab'
fs.mkdirSync(OUT, { recursive: true })

function organicMask(w, h, blobs) {
  const defs = blobs.map((b, i) =>
    `<radialGradient id="b${i}" cx="${b.cx}" cy="${b.cy}" r="${b.r}" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="white" stop-opacity="${b.opacity ?? 1}"/>
      <stop offset="${b.inner ?? 0.35}" stop-color="white" stop-opacity="${b.opacity ?? 1}"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>`
  ).join('\n')
  const rects = blobs.map((_, i) =>
    `<rect width="${w}" height="${h}" fill="url(#b${i})"/>`
  ).join('\n')
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>${defs}</defs>
    ${rects}
  </svg>`)
}

async function extractCloud(opts) {
  const { name, source, crop, outW, mask, modulate, warmth } = opts

  let pipeline = sharp(`${SRC}/${source}`).extract(crop)
  if (opts.flop) pipeline = pipeline.flop()
  pipeline = pipeline.resize(outW)

  if (modulate) pipeline = pipeline.modulate(modulate)

  const { data, info } = await pipeline
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width: W, height: H } = info

  let maskPipeline = sharp(mask(W, H))
    .resize(W, H)
    .ensureAlpha()
    .extractChannel(0)

  if (opts.maskBlur) maskPipeline = maskPipeline.blur(opts.maskBlur)

  const maskBuf = await maskPipeline.raw().toBuffer()

  // Warmth-based sky isolation: make cool/blue sky pixels transparent
  let warmthBuf = null
  if (warmth) {
    const rawWarmth = Buffer.alloc(W * H)
    for (let i = 0; i < W * H; i++) {
      const pi = i * 4
      const r = data[pi], g = data[pi + 1], b = data[pi + 2]
      const w = (r - b) + (r - g) * 0.3
      const { floor, ceil } = warmth
      rawWarmth[i] = w <= floor ? 0
        : w >= ceil ? 255
        : Math.round(((w - floor) / (ceil - floor)) * 255)
    }
    warmthBuf = await sharp(rawWarmth, { raw: { width: W, height: H, channels: 1 } })
      .blur(warmth.blur || 5)
      .raw()
      .toBuffer()
  }

  const out = Buffer.alloc(data.length)
  for (let i = 0; i < W * H; i++) {
    const pi = i * 4
    const organicA = maskBuf[i] / 255
    const warmthA = warmthBuf ? warmthBuf[i] / 255 : 1
    out[pi]     = data[pi]
    out[pi + 1] = data[pi + 1]
    out[pi + 2] = data[pi + 2]
    out[pi + 3] = Math.round((data[pi + 3] / 255) * organicA * warmthA * 255)
  }

  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 88, effort: 5 })
    .toFile(`${OUT}/${name}.webp`)

  const size = Math.round(fs.statSync(`${OUT}/${name}.webp`).size / 1024)
  console.log(`  ${name}: ${W}×${H}, ${size} KB`)
}

console.log('V3.6.1 — Segmenting pictorial clouds from Propuesta A…\n')

// ═══ Propuesta A — Cielo pictórico luminoso (2560×1440) ═══

// FAR-1: Atmospheric wisps — upper sky band (thin distant clouds)
await extractCloud({
  name: 'far-1',
  source: 'A-desktop.png',
  crop: { left: 500, top: 0, width: 1700, height: 400 },
  outW: 1100,
  maskBlur: 3,
  warmth: { floor: -5, ceil: 20, blur: 6 },
  modulate: { brightness: 1.05, saturation: 0.88 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.5, r: 0.55, inner: 0.15, opacity: 1 },
    { cx: 0.25, cy: 0.4, r: 0.35, inner: 0.2, opacity: 0.7 },
    { cx: 0.75, cy: 0.5, r: 0.3, inner: 0.15, opacity: 0.65 },
  ]),
})

// FAR-2: Distant pink mass — upper-right cloud formation
await extractCloud({
  name: 'far-2',
  source: 'A-desktop.png',
  crop: { left: 1800, top: 50, width: 760, height: 600 },
  outW: 850,
  maskBlur: 3,
  warmth: { floor: -5, ceil: 22, blur: 5 },
  modulate: { brightness: 1.03, saturation: 0.9 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.45, cy: 0.5, r: 0.52, inner: 0.2, opacity: 1 },
    { cx: 0.7, cy: 0.35, r: 0.35, inner: 0.15, opacity: 0.8 },
  ]),
})

// MID-1: Golden luminous mass — left cloud with backlight glow
await extractCloud({
  name: 'mid-1',
  source: 'A-desktop.png',
  crop: { left: 0, top: 50, width: 1050, height: 900 },
  outW: 900,
  maskBlur: 3,
  warmth: { floor: -3, ceil: 18, blur: 5 },
  modulate: { brightness: 1.02, saturation: 0.88 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.4, cy: 0.45, r: 0.52, inner: 0.25, opacity: 1 },
    { cx: 0.2, cy: 0.6, r: 0.35, inner: 0.2, opacity: 0.85 },
    { cx: 0.65, cy: 0.3, r: 0.3, inner: 0.12, opacity: 0.65 },
  ]),
})

// MID-2: Cream-pink band — bottom center cloud formation
await extractCloud({
  name: 'mid-2',
  source: 'A-desktop.png',
  crop: { left: 400, top: 900, width: 1700, height: 540 },
  outW: 1000,
  flop: true,
  maskBlur: 3,
  warmth: { floor: -3, ceil: 20, blur: 5 },
  modulate: { brightness: 1.03, saturation: 0.85 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.45, r: 0.55, inner: 0.2, opacity: 1 },
    { cx: 0.3, cy: 0.6, r: 0.3, inner: 0.15, opacity: 0.8 },
    { cx: 0.72, cy: 0.4, r: 0.28, inner: 0.12, opacity: 0.7 },
  ]),
})

// NEAR-1: Dense warm mass — bottom-left corner clouds
await extractCloud({
  name: 'near-1',
  source: 'A-desktop.png',
  crop: { left: 0, top: 750, width: 1200, height: 690 },
  outW: 1050,
  maskBlur: 3,
  warmth: { floor: -3, ceil: 18, blur: 5 },
  modulate: { brightness: 1.0, saturation: 0.9 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.45, cy: 0.45, r: 0.55, inner: 0.25, opacity: 1 },
    { cx: 0.22, cy: 0.6, r: 0.3, inner: 0.15, opacity: 0.85 },
    { cx: 0.72, cy: 0.35, r: 0.3, inner: 0.12, opacity: 0.7 },
  ]),
})

// NEAR-2: Rose formation — right side of the sky
await extractCloud({
  name: 'near-2',
  source: 'A-desktop.png',
  crop: { left: 1550, top: 300, width: 1010, height: 1000 },
  outW: 950,
  maskBlur: 3,
  warmth: { floor: -5, ceil: 20, blur: 5 },
  modulate: { brightness: 1.0, saturation: 0.88 },
  mask: (w, h) => organicMask(w, h, [
    { cx: 0.5, cy: 0.5, r: 0.55, inner: 0.2, opacity: 1 },
    { cx: 0.3, cy: 0.4, r: 0.35, inner: 0.15, opacity: 0.8 },
    { cx: 0.72, cy: 0.6, r: 0.3, inner: 0.12, opacity: 0.75 },
  ]),
})

// Sky base — softened central sky for atmospheric background
{
  const W = 1920, H = 1080
  await sharp(`${SRC}/A-desktop.png`)
    .extract({ left: 700, top: 200, width: 1200, height: 700 })
    .resize(W, H, { fit: 'cover' })
    .blur(10)
    .modulate({ brightness: 1.1, saturation: 0.6 })
    .webp({ quality: 75 })
    .toFile(`${OUT}/sky-base.webp`)

  const size = Math.round(fs.statSync(`${OUT}/sky-base.webp`).size / 1024)
  console.log(`  sky-base: ${W}×${H}, ${size} KB`)
}

console.log('\n✓ V3.6.1 pictorial cloud masses generated.')
