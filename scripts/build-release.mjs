/**
 * REVERENZA — BUILD DE LANZAMIENTO (V7.2).
 *
 * Un export estático no puede desbloquear nada por sí solo: lo que no está en los archivos no existe,
 * y lo que está, está para cualquiera que escriba la URL. De ahí que la protección sea de PUBLICACIÓN,
 * no de interfaz. Este script produce un despliegue que contiene exactamente lo autorizado a una fecha:
 *
 *   1. Aparta del árbol toda ruta que no sea la de lanzamiento, para que ningún otro bundle arrastre
 *      el catálogo completo al despliegue (se restaura siempre, incluso si el build falla).
 *   2. Compila con `REVERENZA_MODE=scheduled` y `REVERENZA_NOW=<fecha>`: la compuerta decide con ese
 *      reloj, no con el del visitante.
 *   3. Borra del export los archivos de las prendas aún no publicadas (imágenes, siluetas y recortes).
 *   4. Escribe `release.json`, el manifiesto que el cliente consulta cuando una cuenta llega a cero.
 *   5. Verifica el resultado archivo por archivo (`verify-release.mjs`) y falla si algo reservado quedó.
 *
 * Uso:
 *   node scripts/build-release.mjs                       → out-release/
 *   node scripts/build-release.mjs /reverenza-preview    → .next-release/ con basePath
 *   REVERENZA_NOW=2026-11-20T00:00:00Z node scripts/build-release.mjs
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const APP = path.join(ROOT, 'src/app')
const STASH = path.join(ROOT, '.release-stash')
/* V9.0: el producto vive en la RAÍZ, así que ya no hay ruta de motion-lab que conservar.
   `RELEASE_ROUTE` sigue disponible para apartar todo menos un laboratorio concreto. */
const ROUTE = process.env.RELEASE_ROUTE ?? ''

const base = process.argv[2] ?? ''
const now = process.env.REVERENZA_NOW ?? new Date().toISOString()
const distDir = base ? '.next-release' : 'out-release'

/** Rutas que SÍ se compilan. Todo lo demás se aparta: su JS contiene el catálogo entero. */
const KEEP_IN_MOTION_LAB = new Set(ROUTE ? [ROUTE] : [])

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/')

/* ── 1. Apartar rutas ───────────────────────────────────────────────────────── */

function stashEntry(from, key) {
  const to = path.join(STASH, key)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.renameSync(from, to)
}

/** El escondite es plano: cada entrada guarda su ruta bajo src/app con '__' como separador. */
function restoreAll() {
  if (!fs.existsSync(STASH)) return 0
  let n = 0
  for (const e of fs.readdirSync(STASH, { withFileTypes: true })) {
    const dest = path.join(APP, e.name.replaceAll('__', path.sep))
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.renameSync(path.join(STASH, e.name), dest)
    n++
  }
  fs.rmSync(STASH, { recursive: true, force: true })
  return n
}

function stashOtherRoutes() {
  fs.mkdirSync(STASH, { recursive: true })
  const moved = []
  /* Raíz: desde V9.0 ES el lanzamiento (apertura + ocho unidades + compuerta), así que se conserva.
     Hasta V8.0 se apartaba porque servía la landing V2.5 con el catálogo entero. */

  const ml = path.join(APP, 'motion-lab')
  for (const e of fs.readdirSync(ml, { withFileTypes: true })) {
    if (e.isDirectory() && KEEP_IN_MOTION_LAB.has(e.name)) continue
    stashEntry(path.join(ml, e.name), `motion-lab__${e.name}`)
    moved.push(`src/app/motion-lab/${e.name}`)
  }
  return moved
}

/* ── Utilidades ─────────────────────────────────────────────────────────────── */

// `shell: true` solo para `npx`. Con shell, una ruta de programa con espacios se parte en dos.
const run = (cmd, args, env, shell = false) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', cwd: ROOT, env, shell })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} → código ${r.status}`)
}

/** Lee la compuerta sin compilar: qué prendas quedan publicadas a esta fecha. */
function gate() {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/garments.ts'), 'utf8')
  const out = []
  const re = /id:\s*'([a-z0-9-]+)'[\s\S]*?order:\s*(\d+)[\s\S]*?revealAt:\s*(null|'([^']+)')/g
  let m
  while ((m = re.exec(src))) {
    const [, id, order, nul, iso] = m
    out.push({ id, order: Number(order), revealAt: nul === 'null' ? null : iso })
  }
  const t = Date.parse(now)
  return out.map((g) => ({ ...g, released: g.revealAt !== null && Date.parse(g.revealAt) <= t }))
}

/* ── Ejecución ──────────────────────────────────────────────────────────────── */

const recovered = restoreAll()
if (recovered) console.log(`· recuperadas ${recovered} rutas de un intento anterior`)

const catalog = gate().filter((g) => g.order <= 8)
const sealed = catalog.filter((g) => !g.released)
const released = catalog.filter((g) => g.released)

console.log(`REVERENZA · build de lanzamiento`)
console.log(`  fecha de corte : ${now}`)
console.log(`  publicadas     : ${released.map((g) => g.id).join(', ') || '(ninguna)'}`)
console.log(`  reservadas     : ${sealed.map((g) => g.id).join(', ') || '(ninguna)'}`)

let moved = []
try {
  moved = stashOtherRoutes()
  console.log(`  rutas apartadas: ${moved.length}`)

  run('npx', ['next', 'build'], {
    ...process.env,
    REVERENZA_MODE: 'scheduled',
    REVERENZA_NOW: now,
    PAGES_BASE_PATH: base || '',
    RELEASE_DIST_DIR: distDir,
    MSYS_NO_PATHCONV: '1',
  }, process.platform === 'win32')
} finally {
  const back = restoreAll()
  console.log(`  rutas restauradas: ${back}`)
}

const outDir = path.join(ROOT, distDir)
if (!fs.existsSync(outDir)) throw new Error(`no se generó ${distDir}`)

/* ── 3. Retirar del export los archivos reservados ──────────────────────────── */

let removed = 0
for (const g of sealed) {
  const dir = path.join(outDir, 'reverenza/assets', g.id)
  if (fs.existsSync(dir)) {
    removed += fs.readdirSync(dir).length
    fs.rmSync(dir, { recursive: true, force: true })
  }
  for (const suffix of ['silhouette', 'art', 'front', 'back']) {
    const f = path.join(outDir, 'reverenza', `${g.id}-${suffix}.webp`)
    if (fs.existsSync(f)) { fs.rmSync(f); removed++ }
  }
}
console.log(`  archivos reservados retirados: ${removed}`)

/* ── 4. Manifiesto del despliegue ───────────────────────────────────────────── */

fs.writeFileSync(
  path.join(outDir, 'release.json'),
  JSON.stringify({
    builtAt: now,
    mode: 'scheduled',
    total: catalog.length,
    releasedOrders: released.map((g) => g.order),
  }, null, 2),
)
console.log(`  release.json → ${released.length}/${catalog.length} publicadas`)

/* ── 5. Verificación ────────────────────────────────────────────────────────── */

run(process.execPath, [path.join(ROOT, 'scripts/verify-release.mjs'), distDir, now], process.env)
console.log(`\nListo: ${rel(outDir)}`)
