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
