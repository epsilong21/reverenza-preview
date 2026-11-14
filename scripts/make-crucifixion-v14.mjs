/**
 * CRUCIFIXION V1.4 — recurso ambiental (NO es producto).
 * Deriva UN plano de la fotografía del fresco ya usada en la apertura (public/editions-study/sky-b.webp,
 * Tiepolo · foto Myriam Thyes, CC BY-SA 4.0 → crédito en editions/credits.ts):
 *   chamber.webp — estatuas de yeso y cornisa, oscurecidas (plano lejano; se muestra desenfocado: profundidad de campo).
 * (Se probó aislar el manto carmesí por color como cortina: quedaba como una mancha con huecos y se descartó.)
 * No se toca ninguna imagen de producto. Uso: node scripts/make-crucifixion-v14.mjs
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const SRC = 'public/editions-study/sky-b.webp'
const OUT = 'public/crucifixion-v14'
await mkdir(OUT, { recursive: true })

await sharp(SRC)
  .extract({ left: 640, top: 880, width: 1100, height: 600 })
  .resize({ width: 1760, kernel: 'lanczos3' })
  .modulate({ brightness: 0.62, saturation: 0.55 })
  .blur(1.1)
  .webp({ quality: 74 })
  .toFile(`${OUT}/chamber.webp`)

console.log('listo →', OUT)

// ── V1.5: acercamientos a resolución de maestro (los publicados tenían 800 px; los maestros, ~1600 px) ──
// Fuente: assets-src/reverenza/crucifixion/ (ignorada por Git; mismos insumos de la ficha, sin retoque ni reencuadre).
await sharp('assets-src/reverenza/crucifixion/detail-03-label-streetwear-tag.png').resize({ width: 1400, kernel: 'lanczos3' }).webp({ quality: 84 }).toFile(`${OUT}/macro-tag.webp`)
await sharp('assets-src/reverenza/crucifixion/detail-04-label-leather-patch.png').resize({ width: 1400, kernel: 'lanczos3' }).webp({ quality: 84, alphaQuality: 90 }).toFile(`${OUT}/macro-leather.webp`)
console.log('macros V1.5 listos')
