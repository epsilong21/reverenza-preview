/**
 * mask-cloud-warmth.mjs
 *
 * Builds an organic alpha mask for a pictorial cloud image based on
 * chromatic warmth. Warm pixels (cloud) → opaque, cool pixels (sky) → transparent.
 *
 * The mask follows the painting's natural cloud edges instead of using
 * geometric shapes (circles, ellipses, rectangles).
 *
 * Usage:
 *   node scripts/mask-cloud-warmth.mjs <input> <output> [options]
 *
 * Options:
 *   --crop x,y,w,h      Crop before processing
 *   --warmth-weight N    Weight for warmth signal (default: 1.0)
 *   --density-weight N   Weight for paint density signal (default: 0.3)
 *   --threshold N        Below this cloudness → transparent (default: 0.15)
 *   --solid N            Above this cloudness → fully opaque (default: 0.55)
 *   --blur N             Gaussian blur radius for mask smoothing (default: 3)
 *   --preview            Also save a _mask.png showing just the alpha channel
 */

import sharp from 'sharp'
import { resolve, dirname, basename, extname } from 'path'

const args = process.argv.slice(2)
const inputPath = args[0]
const outputPath = args[1]

if (!inputPath || !outputPath) {
  console.error('Usage: node mask-cloud-warmth.mjs <input> <output> [options]')
  process.exit(1)
}

let cropRegion = null
let warmthWeight = 1.0
let densityWeight = 0.3
let threshold = 0.15
let solid = 0.55
let blurRadius = 3
let savePreview = false

for (let i = 2; i < args.length; i++) {
  const a = args[i], v = args[i + 1]
  if (a === '--crop' && v) { const p = v.split(',').map(Number); cropRegion = { left: p[0], top: p[1], width: p[2], height: p[3] }; i++ }
  else if (a === '--warmth-weight' && v) { warmthWeight = parseFloat(v); i++ }
  else if (a === '--density-weight' && v) { densityWeight = parseFloat(v); i++ }
  else if (a === '--threshold' && v) { threshold = parseFloat(v); i++ }
  else if (a === '--solid' && v) { solid = parseFloat(v); i++ }
  else if (a === '--blur' && v) { blurRadius = parseInt(v); i++ }
  else if (a === '--preview') { savePreview = true }
}

async function run() {
  let img = sharp(resolve(inputPath))

  if (cropRegion) {
    img = img.extract(cropRegion)
  }

  // Always ensure 4 channels, then work with RGB, ignore existing alpha
  const { data, info } = await img
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height, channels } = info
  console.log(`Input: ${width}×${height}, ${channels}ch`)

  // ── Step 1: Compute "cloudness" per pixel ─────────────────────
  const cloudness = new Float32Array(width * height)
  let cnMin = Infinity, cnMax = -Infinity

  for (let i = 0; i < width * height; i++) {
    const si = i * channels
    const r = data[si] / 255
    const g = data[si + 1] / 255
    const b = data[si + 2] / 255

    // Warmth: how much warmer the pixel is than neutral
    // Clouds in baroque paintings are warm (peach, rose, cream)
    // Sky is cool (blue-gray, lavender)
    const warmth = Math.max(0, (r - b) + (r - g) * 0.3)

    // Paint density: how "painted" (saturated/dark) vs. empty sky
    // Dark cloud shadows are still cloud even if not warm
    const maxC = Math.max(r, g, b)
    const minC = Math.min(r, g, b)
    const saturation = maxC > 0 ? (maxC - minC) / maxC : 0
    const darkness = 1 - (r + g + b) / 3

    // Combined cloudness signal
    const cn = warmth * warmthWeight + (saturation + darkness * 0.5) * densityWeight

    cloudness[i] = cn
    if (cn < cnMin) cnMin = cn
    if (cn > cnMax) cnMax = cn
  }

  console.log(`Cloudness range: ${cnMin.toFixed(3)} – ${cnMax.toFixed(3)}`)
  console.log(`Threshold: ${threshold}, Solid: ${solid}`)

  // ── Step 2: Convert cloudness to alpha with smooth ramp ───────
  // Build a grayscale mask image
  const maskBuf = Buffer.alloc(width * height)

  // Edge feathering: smooth rectangle edges so the cloud
  // doesn't have hard rectangular boundaries
  const featherPx = Math.round(Math.min(width, height) * 0.06)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const cn = cloudness[i]
      let alpha
      if (cn <= threshold) {
        alpha = 0
      } else if (cn >= solid) {
        alpha = 1
      } else {
        const t = (cn - threshold) / (solid - threshold)
        alpha = t * t * (3 - 2 * t)
      }

      // Apply edge feathering — multiplicative so it only softens,
      // never adds opacity where cloudness says transparent
      if (featherPx > 0) {
        const distLeft = x
        const distRight = width - 1 - x
        const distTop = y
        const distBottom = height - 1 - y
        const distEdge = Math.min(distLeft, distRight, distTop, distBottom)
        if (distEdge < featherPx) {
          const edgeFactor = distEdge / featherPx
          // Smoothstep edge falloff
          const smooth = edgeFactor * edgeFactor * (3 - 2 * edgeFactor)
          alpha *= smooth
        }
      }

      maskBuf[i] = Math.round(alpha * 255)
    }
  }

  // ── Step 3: Smooth the mask to avoid jagged edges ─────────────
  let maskImg = sharp(maskBuf, { raw: { width, height, channels: 1 } })
  if (blurRadius > 0) {
    maskImg = maskImg.blur(blurRadius)
  }
  const smoothMask = await maskImg.raw().toBuffer()

  // ── Step 4: Apply mask to original RGB ────────────────────────
  const out = Buffer.alloc(width * height * 4)
  let transparentPx = 0, solidPx = 0, semiPx = 0

  // Background color: shift sky-colored pixels toward crema so
  // semi-transparent sky tones blend invisibly on the crema stage.
  // The blend is driven by cloudness (warm/cold), not by alpha.
  const BG_R = 0xd6, BG_G = 0xcd, BG_B = 0xc2

  for (let i = 0; i < width * height; i++) {
    const si = i * channels
    const a = smoothMask[i]

    // Use cloudness to decide how much to shift RGB toward crema.
    // Sky pixels (low cloudness): RGB → crema, so they're invisible on crema bg.
    // Cloud pixels (high cloudness): keep original warm/painted color.
    const cn = cloudness[i]
    const cloudFactor = Math.min(1, Math.max(0, (cn - threshold) / (solid - threshold)))
    const bgFactor = 1 - cloudFactor

    out[i * 4]     = Math.round(data[si]     * cloudFactor + BG_R * bgFactor)
    out[i * 4 + 1] = Math.round(data[si + 1] * cloudFactor + BG_G * bgFactor)
    out[i * 4 + 2] = Math.round(data[si + 2] * cloudFactor + BG_B * bgFactor)
    out[i * 4 + 3] = a

    if (a === 0) transparentPx++
    else if (a === 255) solidPx++
    else semiPx++
  }

  const total = width * height
  console.log(`Result: transparent ${(transparentPx / total * 100).toFixed(1)}%, solid ${(solidPx / total * 100).toFixed(1)}%, semi ${(semiPx / total * 100).toFixed(1)}%`)

  // ── Step 5: Save output ───────────────────────────────────────
  const ext = outputPath.endsWith('.webp') ? 'webp' : 'png'
  const pipeline = sharp(out, { raw: { width, height, channels: 4 } })

  if (ext === 'webp') {
    await pipeline.webp({ quality: 90, effort: 6 }).toFile(resolve(outputPath))
  } else {
    await pipeline.png({ compressionLevel: 6 }).toFile(resolve(outputPath))
  }

  const stat = (await import('fs')).statSync(resolve(outputPath))
  console.log(`Output: ${outputPath} (${(stat.size / 1024).toFixed(0)} KB)`)

  // ── Step 6: Optional mask preview ─────────────────────────────
  if (savePreview) {
    const previewPath = resolve(
      dirname(outputPath),
      basename(outputPath, extname(outputPath)) + '_mask.png'
    )
    await sharp(smoothMask, { raw: { width, height, channels: 1 } })
      .png()
      .toFile(previewPath)
    console.log(`Mask preview: ${previewPath}`)
  }
}

run().catch(console.error)
