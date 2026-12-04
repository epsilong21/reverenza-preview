const fs = require('fs'), path = require('path')
const root = '.next-pages'
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
const files = walk(root)
const rel = f => f.replace(root, '').split(path.sep).join('/')
const forbidden = files.filter(f => {
  const r = rel(f)
  if (/\.(pdf|psd|ai|map)$/i.test(r)) return true
  if (/assets-src|backup|\.env/i.test(r)) return true
  if (/\.png$/i.test(r) && !/^\/cloud-lab\//i.test(r)) return true
  return false
})
console.log('ARCHIVOS PROHIBIDOS:', forbidden.length, forbidden.slice(0, 6).map(rel))
const txt = files.filter(f => /\.(html|js|txt|json)$/i.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n')
const checks = {
  'Cortes (07 sellada)': /\bCortes\b/,
  'Mesh negra (08 sellada)': /Mesh negra/i,
  'tanktop (inventario interno)': /tanktop/i,
  'FICHA TECNICA / pdf': /FICHA T[EÉ]CNICA|\.pdf/i,
  'ruta local': /C:\Users/i,
  'nueve prendas': /nueve prendas/i,
}
for (const k of Object.keys(checks)) console.log(k + ':', checks[k].test(txt) ? 'PRESENTE (revisar)' : 'ok')
