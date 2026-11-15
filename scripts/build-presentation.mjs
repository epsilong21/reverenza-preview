// Compila la landing en MODO PRESENTACIÓN (ocho prendas reveladas) y comprueba el HTML exportado. Multiplataforma (sin cross-env).
//   node scripts/build-presentation.mjs                      → out/            (preview local, sin prefijo)
//   node scripts/build-presentation.mjs /reverenza-preview   → .next-pages/   (GitHub Pages, con basePath)
import { spawnSync } from 'node:child_process'

const base = process.argv[2] ?? ''
const env = { ...process.env, REVERENZA_MODE: 'presentation', ...(base ? { PAGES_BASE_PATH: base } : {}), MSYS_NO_PATHCONV: '1' }
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', env, shell: process.platform === 'win32' })
  if (r.status !== 0) process.exit(r.status ?? 1)
}
run('npx', ['next', 'build'])
run('node', ['scripts/test-presentation.mjs', base ? '.next-pages' : 'out', base])
