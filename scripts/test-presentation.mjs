// Comprueba el HTML EXPORTADO del modo presentación (no la lógica: eso es test:reveal).
// Uso: REVERENZA_MODE=presentation npm run build && node scripts/test-presentation.mjs [carpeta=out] [basePath=]
//      (para el build de GitHub Pages: PAGES_BASE_PATH=/reverenza-preview → carpeta .next-pages, basePath /reverenza-preview)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const dir = process.argv[2] ?? 'out'
const base = process.argv[3] ?? ''
const NAMES = ['Blake Ancient', 'Crucifixion', 'Head of Christ', 'Saint Peter', 'Madonna', 'Pedrería', 'Cortes', 'Mesh negra']

const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
// Texto/atributos visibles: sin <script> (ahí viaja el payload RSC con los datos de las 8 prendas, p. ej. `teaser`).
const visible = html.replace(/<script[\s\S]*?<\/script>/g, '')

// 1) Las ocho prendas, reveladas desde el primer HTML (no por CSS ni tras hidratar).
assert.equal((visible.match(/data-state="revealed"/g) ?? []).length, 8, 'el catálogo debe tener 8 prendas con data-state="revealed"')
assert.equal((visible.match(/data-state="(soon|countdown)"/g) ?? []).length, 0, 'ninguna prenda sellada ni en cuenta atrás')
for (const n of NAMES) assert.ok(visible.includes(n), `falta el nombre real «${n}» en el HTML`)
for (let i = 1; i <= 8; i++) assert.ok(!new RegExp(`>\\s*Prenda 0${i}\\s*<`).test(visible), `aparece el nombre genérico «Prenda 0${i}»`)

// 2) Sin rastro de revelaciones temporales.
assert.equal((visible.match(/<time\b/g) ?? []).length, 0, 'no debe haber contadores (<time>)')
for (const t of ['Próxim', 'Lo que viene', 'Siguiente revelación', 'Ninguna', 'a la vista', 'El resto llega', 'Todavía sellada', 'id="proximas"']) {
  assert.ok(!visible.includes(t), `texto de revelaciones temporales presente: «${t}»`)
}

// 3) Mensaje editorial, estructura y navegación.
for (const t of ['Ocho prendas.', 'Una colección.', 'id="coleccion"', 'id="complementos"', 'id="informacion"', 'id="creditos"', 'Entrar en la experiencia de']) {
  if (t.startsWith('Entrar')) continue // las entradas se montan en cliente (ver ExperienceEntry): se comprueban en el navegador
  assert.ok(visible.includes(t), `falta «${t}»`)
}
for (const n of ['blake-ancient', 'crucifixion', 'head-of-christ', 'saint-peter', 'madonna', 'pedreria', 'cortes', 'mesh-negra']) {
  assert.ok(visible.includes(`id="prenda-${n}"`), `falta la sección de la prenda ${n}`)
  assert.ok(visible.includes(`href="#prenda-${n}"`), `falta el enlace del catálogo a ${n}`)
}

// 4) Rutas de imágenes con el prefijo de publicación y archivos existentes.
const srcs = [...html.matchAll(/(?:src|href)="(\/[^"?]+\.(?:webp|png|svg))(?:\?[^"]*)?"/g)].map((m) => m[1])
assert.ok(srcs.length > 8, 'no se encontraron imágenes en el HTML')
const root = path.resolve(dir)
for (const s of srcs) {
  if (base) assert.ok(s.startsWith(base + '/'), `ruta sin basePath «${base}»: ${s}`)
  const file = path.join(root, decodeURIComponent(s.slice(base.length)))
  assert.ok(fs.existsSync(file), `no existe el archivo ${s}`)
}

// 5) Archivos que NO deben publicarse.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
const files = walk(root)
// PNG allowed only in cloud-lab (alpha mask textures for cloud animation); all other PNGs are forbidden.
const forbidden = files.filter((f) => {
  const rel = f.replace(root, '').replace(/\\/g, '/')
  if (/\.(pdf|psd|ai|map)$/i.test(f)) return true
  if (/assets-src|backup|\.env/i.test(rel)) return true
  if (/\.png$/i.test(rel) && !/^[/\\]cloud-lab[/\\]/i.test(rel)) return true
  return false
})
assert.deepEqual(forbidden, [], `archivos que no deben publicarse: ${forbidden.join(', ')}`)

// 6) Nada interno en el export: inventarios que citan el PDF o rutas locales, y el precio de la ficha (no se publica sin aprobación).
const manifests = files.filter((f) => /manifest\.json$/i.test(f))
assert.deepEqual(manifests, [], `manifest.json no debe publicarse (cita el PDF y rutas locales): ${manifests.join(', ')}`)
const TEXT = /\.(html|txt|js|json|css|svg|xml)$/i
const LEAKS = [/REVERENZA\.pdf/i, /\.pdf\b/i, /C:[\\/]+Users/i, /Usuario[\\/]/i, /assets-src/i, /unitPriceCOP/, /90[.,]?000/, /\bIVA\b/]
for (const f of files.filter((x) => TEXT.test(x))) {
  const txt = fs.readFileSync(f, 'utf8')
  for (const re of LEAKS) assert.ok(!re.test(txt), `dato interno en el export (${re}): ${path.relative(root, f)}`)
}

console.log(`presentation OK · ${NAMES.length} prendas, ${new Set(srcs).size} recursos, ${files.length} archivos en ${dir}`)
