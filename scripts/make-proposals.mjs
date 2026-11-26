/**
 * V3.4 — Dos propuestas estáticas del Hero REVERENZA con cielo pictórico real.
 *
 * Fuente: Tiepolo «Asia» (Würzburg, CC BY-SA 4.0, Myriam Thyes).
 * Región: franja superior con masa nubosa rosa/crema, cielo pintado azul grisáceo,
 *         y rayos dorados. Figuras (Mercurio, Apolo) suavizadas con sigma 3 —
 *         presencias pictóricas, no manchas amorfas.
 *
 * Propuesta A — Cielo pictórico luminoso:
 *   Imagen volteada horizontalmente. Masa nubosa rosa a la izquierda,
 *   cielo abierto pintado al centro (donde va REVERENZA), rayos dorados sutiles.
 *   Paleta natural de Tiepolo (azul grisáceo, rosa, crema, dorado). Título oscuro.
 *
 * Propuesta B — Cielo pictórico dramático:
 *   Mismo encuadre, oscurecido. Cielo → azul profundo/carbón.
 *   Nubes retienen su calidez rosa/ámbar como únicas áreas luminosas.
 *   Los rayos dorados se convierten en luz dirigida. Título crema/dorado.
 *
 * Salida: docs/review-v3.4-proposals/
 */
import sharp from 'sharp'
import fs from 'node:fs'

const RAW = 'assets-src/editions-study/raw'
const OUT = 'docs/review-v3.4-proposals'
fs.mkdirSync(OUT, { recursive: true })

// ─── SVG helpers ───

function vignetteSvg(w, h, cx, cy, r, strength) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="v" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="objectBoundingBox">
      <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${strength}"/>
    </radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#v)"/>
  </svg>`)
}

function titleSvg(w, h, { color, opacity, letterSpacing = 0.06, yPos = 0.50 }) {
  const fs1 = Math.round(w * 0.088)
  const fs2 = Math.round(w * 0.014)
  const fs3 = Math.round(w * 0.0085)
  const y1 = Math.round(h * yPos)
  const y2 = y1 + Math.round(fs1 * 0.55)
  const y3 = Math.round(h * 0.93)
  const ls = Math.round(fs1 * letterSpacing)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <text x="50%" y="${y1}" text-anchor="middle" dominant-baseline="central"
      fill="${color}" fill-opacity="${opacity}"
      font-family="'Bodoni Moda','Didot','Playfair Display',serif"
      font-size="${fs1}" font-weight="400" letter-spacing="${ls}">REVERENZA</text>
    <text x="50%" y="${y2}" text-anchor="middle"
      fill="${color}" fill-opacity="${opacity * 0.6}"
      font-family="'IBM Plex Mono','Courier New',monospace"
      font-size="${fs2}" font-weight="400" letter-spacing="${Math.round(fs2 * 0.3)}">MNFSTO — ART DEPT</text>
    <text x="50%" y="${y3}" text-anchor="middle"
      fill="${color}" fill-opacity="${opacity * 0.35}"
      font-family="'IBM Plex Mono','Courier New',monospace"
      font-size="${fs3}" font-weight="400" letter-spacing="${Math.round(fs3 * 0.4)}">DESPLÁZATE PARA DESCUBRIR</text>
  </svg>`)
}

// ─── Source: Tiepolo Asia panoramic sky (top ~48%) ───
// The region spans: left cloud bank (pink/cream) → open sky (blue-grey) → sunbeam clouds (pink/gold/rose)
// Figures: Mercury (left-center), Apollo cluster (right). Both suavized by sigma 3.
// FLIPPED horizontally: pink clouds LEFT, open sky CENTER, golden atmosphere RIGHT.

// Desktop: right half of Asia, upper sky strip (avoids Mercury)
// After flop: golden rays LEFT (vignette), pink clouds CENTER, clean sky RIGHT
const DESKTOP_CROP = { left: 1500, top: 0, width: 2340, height: Math.round(2560 * 0.38) }

// Mobile: focused vertical strip from cloud-sky transition zone (top 47%)
// Narrower + shorter to avoid figure scenes in lower fresco
const MOBILE_CROP = { left: 2100, top: 0, width: 1000, height: 1200 }

async function extractBase(w, h) {
  const isMobile = h > w
  const crop = isMobile ? MOBILE_CROP : DESKTOP_CROP
  return sharp(`${RAW}/tiepolo-asia.jpg`)
    .extract(crop)
    .flop()
    .resize(w, h, { fit: 'cover', position: isMobile ? 'top' : 'centre' })
    .blur(isMobile ? 3 : 5)
    .toBuffer()
}

// ═══ PROPUESTA A — CIELO PICTÓRICO LUMINOSO ═══
async function proposalA(w, h, label) {
  const base = await extractBase(w, h)

  // Light warm grading: preserve Tiepolo's natural palette, slight brightness lift
  const graded = await sharp(base)
    .modulate({ brightness: 1.05, saturation: 0.9 })
    .toBuffer()

  // Asymmetric vignette — center shifted right to darken left edge (figures)
  const vig = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <radialGradient id="v" cx="0.62" cy="0.46" r="0.50" gradientUnits="objectBoundingBox">
        <stop offset="0.3" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.5"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#v)"/>
  </svg>`)

  // Title: dark warm brown for contrast against light painted sky
  const title = titleSvg(w, h, { color: '#1e150c', opacity: 0.92, yPos: 0.48 })

  await sharp(graded)
    .composite([
      { input: vig, blend: 'multiply' },
      { input: title, blend: 'over' },
    ])
    .webp({ quality: 92 })
    .toFile(`${OUT}/proposal-A-${label}.webp`)

  const size = Math.round(fs.statSync(`${OUT}/proposal-A-${label}.webp`).size / 1024)
  console.log(`A ${label}: ${w}×${h}, ${size} KB`)
}

// ═══ PROPUESTA B — CIELO PICTÓRICO DRAMÁTICO ═══
async function proposalB(w, h, label) {
  const base = await extractBase(w, h)

  // Dramatic grading: visible clouds with muted warm palette
  const graded = await sharp(base)
    .modulate({ brightness: 0.6, saturation: 0.8 })
    .toBuffer()

  // Warm vignette: deep warm darkness on edges, transparent center reveals clouds
  const vig = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <radialGradient id="v2" cx="0.55" cy="0.44" r="0.50" gradientUnits="objectBoundingBox">
        <stop offset="0.25" stop-color="#120a04" stop-opacity="0"/>
        <stop offset="0.7" stop-color="#120a04" stop-opacity="0.5"/>
        <stop offset="1" stop-color="#0a0502" stop-opacity="0.82"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#v2)"/>
  </svg>`)

  // Title: warm cream for legibility against dark sky
  const title = titleSvg(w, h, { color: '#f2e8d8', opacity: 0.95, yPos: 0.48 })

  await sharp(graded)
    .composite([
      { input: vig, blend: 'over' },
      { input: title, blend: 'over' },
    ])
    .webp({ quality: 92 })
    .toFile(`${OUT}/proposal-B-${label}.webp`)

  const size = Math.round(fs.statSync(`${OUT}/proposal-B-${label}.webp`).size / 1024)
  console.log(`B ${label}: ${w}×${h}, ${size} KB`)
}

// ─── Generate ───
console.log('Generating proposals…')
console.log('Source: Tiepolo Asia top 48%, flipped, sigma 3')
console.log()

await proposalA(1440, 900, '1440x900')
await proposalA(390, 844, '390x844')
await proposalB(1440, 900, '1440x900')
await proposalB(390, 844, '390x844')

console.log(`\n✓ All proposals saved to ${OUT}`)
