// Siluetas (solo forma, sin diseño) a partir del alfa de cada vista delantera → public/reverenza/*-silhouette.webp
// Uso: node scripts/make-silhouettes.mjs   (tras extract-reverenza.mjs). Imprime también el color medio de la tela.
import sharp from 'sharp'
const ids = ['blake-ancient', 'crucifixion', 'head-of-christ', 'saint-peter', 'madonna', 'pedreria', 'cortes', 'mesh-negra']
for (const id of ids) {
  const src = `public/reverenza/${id}-front.webp`
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  // color medio de la zona baja-central de la prenda (sin estampado grande)
  let r = 0, g = 0, b = 0, n = 0
  for (let y = Math.floor(H * 0.74); y < Math.floor(H * 0.88); y++) for (let x = Math.floor(W * 0.3); x < Math.floor(W * 0.7); x++) {
    const i = (y * W + x) * 4
    if (data[i + 3] > 250) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++ }
  }
  const hex = '#' + [r, g, b].map((v) => Math.round(v / Math.max(n, 1)).toString(16).padStart(2, '0')).join('')
  const out = Buffer.alloc(W * H * 4)
  for (let i = 0; i < W * H; i++) { out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = 255; out[i * 4 + 3] = data[i * 4 + 3] }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).resize({ height: 520 }).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/reverenza/${id}-silhouette.webp`)
  console.log(id, `${W}x${H}`, hex)
}
