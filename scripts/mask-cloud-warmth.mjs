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
 *   --denoise [N]        Vertical N-row average on source RGB to remove scan lines
 *                        (default N=3 when flag given without value)
 *   --source-blur N      Gaussian blur (sigma N) on source before cloudness computation
 *                        (removes moiré/scan-line artifacts from scanned artwork)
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
let denoiseRows = 0  // 0 = off; N = average over N vertical rows (3 removes scan lines)
let sourceBlur = 0   // 0 = off; Gaussian sigma applied to source BEFORE cloudness computation

for (let i = 2; i < args.length; i++) {
  const a = args[i], v = args[i + 1]
  if (a === '--crop' && v) { const p = v.split(',').map(Number); cropRegion = { left: p[0], top: p[1], width: p[2], height: p[3] }; i++ }
  else if (a === '--warmth-weight' && v) { warmthWeight = parseFloat(v); i++ }
  else if (a === '--density-weight' && v) { densityWeight = parseFloat(v); i++ }
  else if (a === '--threshold' && v) { threshold = parseFloat(v); i++ }
  else if (a === '--solid' && v) { solid = parseFloat(v); i++ }
  else if (a === '--blur' && v) { blurRadius = parseInt(v); i++ }
  else if (a === '--denoise' && v && !v.startsWith('--')) { denoiseRows = parseInt(v); i++ }
  else if (a === '--denoise') { denoiseRows = 3 }
  else if (a === '--source-blur' && v) { sourceBlur = parseFloat(v); i++ }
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

  // Cream background color (crema stage bg) used throughout
  const BG_R = 0xd6, BG_G = 0xcd, BG_B = 0xc2

  // ── Step 0a: Flatten source alpha ─────────────────────────────
  // Some cloud assets (near-2.webp) have alternating alpha=0/255 pixels
  // from V3.5 extraction (scan-line artifact). Each such transparent pixel
  // is filled from the nearest opaque pixel in the same COLUMN so local
  // cloud colors are preserved.
  //
  // Distinction: scan-line gaps have a close opaque neighbour (≤ SCANLINE_MAX
  // rows away in the same column). Geometric-clip pixels (circle/ellipse mask)
  // are far from any opaque neighbour. Only scan-line gaps are filled; clip
  // pixels are flagged so the output keeps alpha=0 there regardless of warmth.
  const SCANLINE_MAX = 3  // max row distance to call it a scan-line gap
  const clipMask = new Uint8Array(width * height)  // 1 = geometric clip (keep transparent)

  {
    let hadAlpha = false, scanFilled = 0, clipPx = 0
    const src = Buffer.from(data)  // snapshot before any modifications

    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        const i = (y * width + x) * channels
        if (data[i + 3] >= 128) continue  // already opaque
        hadAlpha = true

        // Search for nearest opaque pixel above and below in same column
        let srcY = -1, minDist = Infinity
        for (let dy = 1; dy < height; dy++) {
          const ny = y - dy
          if (ny >= 0 && src[(ny * width + x) * channels + 3] >= 128) {
            if (dy < minDist) { srcY = ny; minDist = dy }
            break
          }
        }
        for (let dy = 1; dy <= minDist + 1 && dy <= SCANLINE_MAX + 1; dy++) {
          const ny = y + dy
          if (ny < height && src[(ny * width + x) * channels + 3] >= 128) {
            if (dy < minDist) { srcY = ny; minDist = dy }
            break
          }
        }

        if (minDist <= SCANLINE_MAX && srcY >= 0) {
          // Scan-line gap: fill from nearest opaque
          const si = (srcY * width + x) * channels
          data[i]     = src[si]
          data[i + 1] = src[si + 1]
          data[i + 2] = src[si + 2]
          data[i + 3] = 255
          scanFilled++
        } else {
          // Geometric clip boundary: fill with bg for warmth computation
          // but mark as clip so final output stays transparent
          data[i] = BG_R; data[i + 1] = BG_G; data[i + 2] = BG_B
          data[i + 3] = 255
          clipMask[y * width + x] = 1
          clipPx++
        }
      }
    }

    if (hadAlpha) console.log(`Source alpha: ${scanFilled} scan-line gaps filled, ${clipPx} clip pixels preserved`)
  }

  // ── Step 0b: Source blur via sharp — applied to separate pipeline ─
  if (sourceBlur > 0) {
    const { data: blurred } = await sharp(data, { raw: { width, height, channels } })
      .blur(sourceBlur)
      .raw()
      .toBuffer({ resolveWithObject: true })
    blurred.copy(data)
    console.log(`Source blur: Gaussian σ=${sourceBlur} applied to flattened RGB`)
  }

  // ── Step 0c: Vertical denoising — remove scan-line artifacts ───
  // A simple N-row vertical average on RGB eliminates the high-frequency
  // alternating-row pattern common in scanned artwork without blurring
  // horizontal cloud edges. Alpha channel is ignored here.
  if (denoiseRows > 0) {
    const half = Math.floor(denoiseRows / 2)
    const src = Buffer.from(data)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const di = (y * width + x) * channels
        for (let c = 0; c < 3; c++) {
          let sum = 0, count = 0
          for (let dy = -half; dy <= half; dy++) {
            const ny = y + dy
            if (ny >= 0 && ny < height) {
              sum += src[(ny * width + x) * channels + c]
              count++
            }
          }
          data[di + c] = Math.round(sum / count)
        }
      }
    }
    console.log(`Denoised: ${denoiseRows}-row vertical average`)
  }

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
  // Note: sharp().blur() on 1-channel raw buffers produces incorrect output
  // (alternating artifacts). Use a pure-JS separable Gaussian blur instead.
  let smoothMask
  if (blurRadius > 0) {
    const sigma = blurRadius
    const radius = Math.ceil(sigma * 2)
    // Build 1D Gaussian kernel
    const kernel = []
    let ksum = 0
    for (let k = -radius; k <= radius; k++) {
      const v = Math.exp(-0.5 * (k / sigma) ** 2)
      kernel.push(v)
      ksum += v
    }
    for (let j = 0; j < kernel.length; j++) kernel[j] /= ksum

    // Horizontal pass
    const temp = new Float32Array(width * height)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0, wsum = 0
        for (let k = -radius; k <= radius; k++) {
          const nx = x + k
          if (nx >= 0 && nx < width) { sum += kernel[k + radius] * maskBuf[y * width + nx]; wsum += kernel[k + radius] }
        }
        temp[y * width + x] = sum / wsum
      }
    }

    // Vertical pass
    smoothMask = Buffer.alloc(width * height)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0, wsum = 0
        for (let k = -radius; k <= radius; k++) {
          const ny = y + k
          if (ny >= 0 && ny < height) { sum += kernel[k + radius] * temp[ny * width + x]; wsum += kernel[k + radius] }
        }
        smoothMask[y * width + x] = Math.round(Math.min(255, Math.max(0, sum / wsum)))
      }
    }
  } else {
    smoothMask = Buffer.from(maskBuf)
  }

  // ── Step 4: Apply mask to original RGB ────────────────────────
  const out = Buffer.alloc(width * height * 4)
  let transparentPx = 0, solidPx = 0, semiPx = 0

  for (let i = 0; i < width * height; i++) {
    const si = i * channels
    // Geometric clip pixels always stay transparent, regardless of warmth
    const a = clipMask[i] ? 0 : smoothMask[i]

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
