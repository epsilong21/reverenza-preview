// Servidor estático mínimo para previsualizar out/ (bajo consumo de memoria). Uso: node scripts/serve-out.mjs out 4100
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const root = process.argv[2], port = Number(process.argv[3])
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain', '.json': 'application/json' }
http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0])
  // `next build` exporta cada ruta como `<ruta>.html`, no como `<ruta>/index.html`: hay que probar ambas formas.
  const bare = p.replace(/\/+$/, '')
  let f = [path.join(root, p, 'index.html'), path.join(root, bare + '.html'), path.join(root, p)]
    .find((c) => fs.existsSync(c) && !fs.statSync(c).isDirectory())
  if (!f) { res.writeHead(404); return res.end('nf') }
  res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(res)
}).listen(port, () => console.log('listo', port))
