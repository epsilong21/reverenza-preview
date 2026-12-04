/**
 * REVERENZA — VERIFICACIÓN DEL DESPLIEGUE (V7.2).
 *
 * Recorre TODOS los archivos del export y falla si alguno contiene algo que pertenezca a una prenda aún
 * no publicada: su identificador, su nombre, la ruta de una imagen, un texto de su ficha o el color de
 * su tema. No se fía de que los componentes estén bien escritos; mira el resultado.
 *
 * Uso: node scripts/verify-release.mjs <carpeta> <fecha-de-corte-ISO>
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gateAt, readCatalog, reservedTokens } from './lib/release-gate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.resolve(ROOT, process.argv[2] ?? 'out-release')
const nowIso = process.argv[3] ?? new Date().toISOString()

/** Datos de escena que viven en `src/lib/release.ts`, no en la ficha. */
const EXTRA = {
  cortes: ['Taupe', 'rgba(190,170,140,0.20)'],
  'mesh-negra': ['rgba(170,185,200,0.18)'],
  'saint-peter': ['Negro carbón', 'rgba(170,155,110,0.22)'],
  madonna: ['Azul pizarra', 'rgba(90,140,190,0.20)'],
  pedreria: ['rgba(230,210,160,0.25)'],
  'head-of-christ': ['rgba(210,130,50,0.28)'],
  crucifixion: ['rgba(190,70,30,0.26)'],
  'blake-ancient': ['Negro lavado', 'rgba(220,170,60,0.32)'],
}

/**
 * Cadenas intencionadamente públicas: el rótulo neutro de la ficha (`teaser`, «Prenda 07») y el estado
 * de la lámina sellada. No describen la pieza; son justamente lo que SÍ debe verse mientras está sellada.
 */
const NEUTRAL = [/^Prenda \d{2}$/, /^Próximamente$/, /^Fecha por confirmar$/]
const isNeutral = (t) => NEUTRAL.some((re) => re.test(t))

const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.txt', '.json', '.map', '.xml', '.svg'])

function* walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) yield* walk(p)
    else yield p
  }
}

const catalog = readCatalog(ROOT)
const gated = gateAt(catalog, nowIso)
const sealed = gated.filter((g) => !g.released)
const released = gated.filter((g) => g.released)
const tokens = reservedTokens(gated, EXTRA)

const files = [...walk(dir)]
const failures = []

/* 1. Ningún archivo reservado presente (acceso directo por URL). */
for (const g of sealed) {
  const bad = files.filter((f) => {
    const r = path.relative(dir, f).replace(/\\/g, '/')
    return r.startsWith(`reverenza/assets/${g.id}/`) || /^reverenza\/[^/]+$/.test(r) && path.basename(r).startsWith(`${g.id}-`)
  })
  for (const f of bad) failures.push(`archivo reservado en el despliegue: ${path.relative(dir, f).replace(/\\/g, '/')}`)
}

/* 2. Ninguna cadena reservada en HTML, JS, CSS, payloads RSC ni manifiestos. */
let scanned = 0
for (const f of files) {
  if (!TEXT.has(path.extname(f).toLowerCase())) continue
  const body = fs.readFileSync(f, 'utf8')
  scanned++
  for (const [id, list] of tokens) {
    for (const t of list) {
      if (isNeutral(t)) continue
      if (body.includes(t)) {
        failures.push(`«${t}» (${id}) aparece en ${path.relative(dir, f).replace(/\\/g, '/')}`)
      }
    }
  }
}

/* 3. El manifiesto coincide con la compuerta. */
const manifestPath = path.join(dir, 'release.json')
if (!fs.existsSync(manifestPath)) {
  failures.push('falta release.json')
} else {
  const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  const want = released.map((g) => g.order).join(',')
  const got = (m.releasedOrders ?? []).join(',')
  if (want !== got) failures.push(`release.json desalineado: esperado [${want}], encontrado [${got}]`)
  if (m.total !== catalog.length) failures.push(`release.json: total ${m.total} ≠ ${catalog.length}`)
}

/* 4. Las ocho unidades siguen ahí. */
// V9.0: la pagina de lanzamiento es la RAIZ. RELEASE_ROUTE sigue sirviendo si se compila un
// laboratorio concreto en su lugar.
const ROUTE = process.env.RELEASE_ROUTE ?? ''
const asPosix = (f) => String(f).split(path.sep).join('/')
const page = ROUTE
  ? files.find((f) => asPosix(f).includes('/' + ROUTE + '/index.html'))
  : files.find((f) => asPosix(f) === asPosix(dir) + '/index.html')
if (!page) {
  failures.push(`no se encontró la página de lanzamiento (${ROUTE || 'raíz'})`)
} else {
  const html = fs.readFileSync(page, 'utf8')
  // Solo las secciones; `prenda-07-title` es el rótulo al que apunta `aria-labelledby`.
  const slots = (html.match(/id="prenda-[^"]+"/g) ?? []).filter((s) => !s.endsWith('-title"')).length
  if (slots !== catalog.length) failures.push(`la página declara ${slots} láminas, se esperaban ${catalog.length}`)
  for (const g of sealed) {
    if (!html.includes(`id="prenda-${String(g.order).padStart(2, '0')}"`)) {
      failures.push(`falta el hueco numerado de la prenda ${g.order}`)
    }
  }
}

/* ── Informe ──────────────────────────────────────────────────────────────── */

console.log(`verify-release · ${path.relative(ROOT, dir)} · corte ${nowIso}`)
console.log(`  publicadas ${released.length}/${catalog.length}: ${released.map((g) => g.id).join(', ') || '—'}`)
console.log(`  reservadas: ${sealed.map((g) => `${g.id} (${tokens.get(g.id).length} cadenas vigiladas)`).join(', ') || '—'}`)
console.log(`  archivos: ${files.length} (${scanned} de texto inspeccionados)`)

if (failures.length) {
  console.error(`\n✗ ${failures.length} fallo(s):`)
  for (const f of failures.slice(0, 40)) console.error(`   · ${f}`)
  if (failures.length > 40) console.error(`   … y ${failures.length - 40} más`)
  process.exit(1)
}
console.log('\n✓ sin rastro de prendas reservadas en el despliegue')
