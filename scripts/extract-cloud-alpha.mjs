/**
 * extract-cloud-alpha.mjs
 *
 * Extracts a cloud with organic alpha from a V3.5 source image.
 * The source images are RGB-only (no alpha), painted on a crema background
 * and originally designed for mix-blend-mode: multiply.
 *
 * This script derives alpha from color distance to the background, producing
 * a solid core with naturally feathered edges that follow the cloud's
 * painted silhouette — no polygonal masks, no uniform blur.
 *
 * Usage:
 *   node scripts/extract-cloud-alpha.mjs <input> <output> [--crop x,y,w,h] [--contrast N] [--gamma N]
 *
 * Example:
 *   node scripts/extract-cloud-alpha.mjs public/editions-study/cloud-2.webp public/cloud-lab/test-alpha.png
 */

import sharp from 'sharp'
import { join, resolve } from 'path'

const args = process.argv.slice(2)
const inputPath = args[0]
const outputPath = args[1]

if (!inputPath || !outputPath) {
  console.error('Usage: node extract-cloud-alpha.mjs <input> <output> [--crop x,y,w,h] [--contrast N] [--gamma N]')
  process.exit(1)
}

// Parse optional args
let cropRegion = null
let contrastMultiplier = 4.5
let gamma = 0.65
let floor = 0.08  // distance below this → fully transparent
let ceiling = 0.9 // alpha above this → fully opaque

for (let i = 2; i < args.length; i++) {
  if (args[i] === '--crop' && args[i + 1]) {
    const [x, y, w, h] = args[i + 1].split(',').map(Number)
    cropRegion = { left: x, top: y, width: w, height: h }
    i++
  } else if (args[i] === '--contrast' && args[i + 1]) {
    contrastMultiplier = parseFloat(args[i + 1])
    i++
  } else if (args[i] === '--gamma' && args[i + 1]) {
    gamma = parseFloat(args[i + 1])
    i++
  } else if (args[i] === '--floor' && args[i + 1]) {
    floor = parseFloat(args[i + 1])
    i++
  } else if (args[i] === '--ceiling' && args[i + 1]) {
    ceiling = parseFloat(args[i + 1])
    i++
  }
}

// Background color: #d6cdc2
const BG_R = 0xd6
const BG_G = 0xcd
const BG_B = 0xc2

// Maximum possible distance from background (to black or white, whichever is further)
const MAX_DIST = Math.sqrt(BG_R ** 2 + BG_G ** 2 + BG_B ** 2) // distance to black

async function run() {
  let img = sharp(resolve(inputPath))

  if (cropRegion) {
    img = img.extract(cropRegion)
  }

  const { data, info } = await img
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height, channels } = info
  console.log(`Input: ${width}×${height}, ${channels} channels`)

  // Create output buffer with alpha
  const out = Buffer.alloc(width * height * 4)

  let minAlpha = 255, maxAlpha = 0
  let solidCount = 0, transparentCount = 0, semiCount = 0
  const total = width * height

  for (let i = 0; i < total; i++) {
    const si = i * channels
    const di = i * 4
    const r = data[si]
    const g = data[si + 1]
    const b = data[si + 2]

    // Euclidean distance from background color
    const dr = r - BG_R
    const dg = g - BG_G
    const db = b - BG_B
    const dist = Math.sqrt(dr * dr + dg * dg + db * db)

    // Normalize to 0-1 range
    let alpha = dist / MAX_DIST

    // Floor: below this distance, the pixel is "background" → transparent
    if (alpha < floor) {
      alpha = 0
    } else {
      // Remap from [floor, 1] to [0, 1]
      alpha = (alpha - floor) / (1 - floor)

      // Apply contrast multiplier to push core toward solid
      alpha = Math.min(alpha * contrastMultiplier, 1)

      // Apply gamma curve: < 1 makes edges more gradual while keeping core solid
      alpha = Math.pow(alpha, gamma)

      // Ceiling: above this, fully opaque (solid core)
      if (alpha > ceiling) alpha = 1
    }

    const a = Math.round(alpha * 255)

    // Keep original RGB, set computed alpha
    out[di] = r
    out[di + 1] = g
    out[di + 2] = b
    out[di + 3] = a

    if (a < minAlpha) minAlpha = a
    if (a > maxAlpha) maxAlpha = a
    if (a === 255) solidCount++
    else if (a === 0) transparentCount++
    else semiCount++
  }

  console.log(`Alpha range: ${minAlpha}-${maxAlpha}`)
  console.log(`Transparent: ${(transparentCount / total * 100).toFixed(1)}%`)
  console.log(`Solid: ${(solidCount / total * 100).toFixed(1)}%`)
  console.log(`Semi: ${(semiCount / total * 100).toFixed(1)}%`)
  console.log(`Params: contrast=${contrastMultiplier}, gamma=${gamma}, floor=${floor}, ceiling=${ceiling}`)

  const ext = outputPath.endsWith('.webp') ? 'webp' : 'png'

  const pipeline = sharp(out, { raw: { width, height, channels: 4 } })

  if (ext === 'webp') {
    await pipeline.webp({ quality: 90, effort: 6 }).toFile(resolve(outputPath))
  } else {
    await pipeline.png({ compressionLevel: 6 }).toFile(resolve(outputPath))
  }

  const stat = (await import('fs')).statSync(resolve(outputPath))
  console.log(`Output: ${outputPath} (${(stat.size / 1024).toFixed(0)} KB)`)
}

run().catch(console.error)
