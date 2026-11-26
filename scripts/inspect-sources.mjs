// Inspects Tiepolo source images: extracts candidate cloud regions WITHOUT destructive processing.
// Outputs diagnostic crops at full quality to docs/review-v3.4-sources/ for visual evaluation.
import sharp from 'sharp'
import fs from 'node:fs'

const RAW = 'assets-src/editions-study/raw'
const OUT = 'docs/review-v3.4-sources'
fs.mkdirSync(OUT, { recursive: true })

// First, get dimensions of each source
for (const name of ['tiepolo-asia.jpg', 'tiepolo-ae.jpg']) {
  const meta = await sharp(`${RAW}/${name}`).metadata()
  console.log(`${name}: ${meta.width}×${meta.height}, ${meta.format}`)
}

// === TIEPOLO ASIA (3840×2560) ===
// The fresco has clouds in the upper portion, but also figures.
// Let's extract several candidate regions to find the best pure-cloud areas.

const asia = `${RAW}/tiepolo-asia.jpg`

// Region A1: Top-left sky — likely has the most cloud mass
await sharp(asia)
  .extract({ left: 0, top: 0, width: 1920, height: 900 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/asia-A1-topleft-0-0-1920x900.webp`)
console.log('asia-A1: top-left quadrant (0,0 → 1920×900)')

// Region A2: Top-center sky
await sharp(asia)
  .extract({ left: 960, top: 0, width: 1920, height: 900 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/asia-A2-topcenter-960-0-1920x900.webp`)
console.log('asia-A2: top-center (960,0 → 1920×900)')

// Region A3: Top-right sky
await sharp(asia)
  .extract({ left: 1920, top: 0, width: 1920, height: 900 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/asia-A3-topright-1920-0-1920x900.webp`)
console.log('asia-A3: top-right (1920,0 → 1920×900)')

// Region A4: Upper-left cloud bank (the pinkish clouds)
await sharp(asia)
  .extract({ left: 0, top: 200, width: 1600, height: 800 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/asia-A4-cloudbank-0-200-1600x800.webp`)
console.log('asia-A4: left cloud bank (0,200 → 1600×800)')

// Region A5: Center sky strip (above the figures)
await sharp(asia)
  .extract({ left: 600, top: 0, width: 2600, height: 600 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/asia-A5-skystrip-600-0-2600x600.webp`)
console.log('asia-A5: sky strip (600,0 → 2600×600)')

// Region A6: Full top 35% — the sky zone
await sharp(asia)
  .extract({ left: 0, top: 0, width: 3840, height: Math.round(2560 * 0.35) })
  .resize(2400)
  .webp({ quality: 90 })
  .toFile(`${OUT}/asia-A6-fullsky35pct.webp`)
console.log('asia-A6: full top 35% resized to 2400w')

// === TIEPOLO AFRICA & EUROPE (3840×2560) ===
const ae = `${RAW}/tiepolo-ae.jpg`

// Region B1: Top-left
await sharp(ae)
  .extract({ left: 0, top: 0, width: 1920, height: 900 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/ae-B1-topleft-0-0-1920x900.webp`)
console.log('ae-B1: top-left (0,0 → 1920×900)')

// Region B2: Top-center
await sharp(ae)
  .extract({ left: 960, top: 0, width: 1920, height: 900 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/ae-B2-topcenter-960-0-1920x900.webp`)
console.log('ae-B2: top-center (960,0 → 1920×900)')

// Region B3: Top-right
await sharp(ae)
  .extract({ left: 1920, top: 0, width: 1920, height: 900 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/ae-B3-topright-1920-0-1920x900.webp`)
console.log('ae-B3: top-right (1920,0 → 1920×900)')

// Region B4: Full top 35%
await sharp(ae)
  .extract({ left: 0, top: 0, width: 3840, height: Math.round(2560 * 0.35) })
  .resize(2400)
  .webp({ quality: 90 })
  .toFile(`${OUT}/ae-B4-fullsky35pct.webp`)
console.log('ae-B4: full top 35% resized to 2400w')

// Region B5: Upper-center cloud mass
await sharp(ae)
  .extract({ left: 800, top: 100, width: 2200, height: 800 })
  .webp({ quality: 90 })
  .toFile(`${OUT}/ae-B5-cloudmass-800-100-2200x800.webp`)
console.log('ae-B5: center cloud mass (800,100 → 2200×800)')

console.log('\n✓ All diagnostic crops saved to', OUT)
console.log('Inspect visually to identify best pure-cloud regions.')
