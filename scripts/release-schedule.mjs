/**
 * REVERENZA — CALENDARIO DE PUBLICACIÓN (V7.2).
 *
 * Un export estático no se desbloquea solo: la pieza aparece cuando se publica el build de su fecha.
 * Este script dice qué hay autorizado ahora, cuál es el próximo corte y qué habría que ejecutar en él.
 *
 * Uso:  node scripts/release-schedule.mjs [--now ISO] [--cron]
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gateAt, readCatalog } from './lib/release-gate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)
const nowIso = argv.includes('--now') ? argv[argv.indexOf('--now') + 1] : new Date().toISOString()

const catalog = readCatalog(ROOT)
const gated = gateAt(catalog, nowIso)
const now = Date.parse(nowIso)

const pending = gated
  .filter((g) => !g.released && g.revealAt !== null)
  .sort((a, b) => Date.parse(a.revealAt) - Date.parse(b.revealAt))
const undated = gated.filter((g) => g.revealAt === null)

const fmt = (iso) => {
  const ms = Date.parse(iso) - now
  const d = Math.floor(ms / 86400000)
  const h = Math.floor((ms % 86400000) / 3600000)
  return `${iso}  (en ${d} d ${h} h)`
}

console.log(`REVERENZA · calendario de publicación`)
console.log(`  ahora: ${nowIso}\n`)
console.log(`  publicadas (${gated.filter((g) => g.released).length}/${catalog.length}):`)
for (const g of gated.filter((x) => x.released)) console.log(`    ${String(g.order).padStart(2, '0')}  ${g.id}`)

console.log(`\n  pendientes con fecha autorizada:`)
if (!pending.length) console.log('    —')
for (const g of pending) console.log(`    ${String(g.order).padStart(2, '0')}  ${g.id.padEnd(16)} ${fmt(g.revealAt)}`)

console.log(`\n  sin fecha (no se pueden programar):`)
if (!undated.length) console.log('    —')
for (const g of undated) console.log(`    ${String(g.order).padStart(2, '0')}  ${g.id}`)

const next = pending[0]
console.log(`\n  próximo despliegue: ${next ? `${next.revealAt} → libera ${next.id}` : 'ninguno programable'}`)

if (next) {
  const d = new Date(next.revealAt)
  console.log(`\n  En ese instante (UTC) hay que ejecutar:`)
  console.log(`    node scripts/build-release.mjs /reverenza-preview/release-v72`)
  console.log(`    (y publicar la carpeta .next-release; el build vuelve a leer la compuerta con su reloj)`)
  if (argv.includes('--cron')) {
    console.log(`\n  cron (UTC) para ese corte:`)
    console.log(`    ${d.getUTCMinutes()} ${d.getUTCHours()} ${d.getUTCDate()} ${d.getUTCMonth() + 1} *`)
  }
}

console.log(`
  Nota: el navegador no decide nada. Cuando una cuenta llega a cero, la página consulta
  release.json y solo recarga si el despliegue ya trajo la pieza (ver useReleaseWatch).`)
