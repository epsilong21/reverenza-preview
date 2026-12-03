'use strict'
// Fuga real de prendas selladas: HTML estático, red y DOM, con la forma de ruta correcta.
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const BASE = process.env.QA_BASE || 'http://localhost:4100'
const ROUTE = '/motion-lab/reverenza-v71'
const ROOT = path.join(__dirname, '..')
const SEALED = ['cortes', 'mesh-negra']

;(async () => {
  const doc = fs.readFileSync(path.join(ROOT, 'out/motion-lab/reverenza-v71.html'), 'utf8')
  const b = await chromium.launch({ channel: 'chrome' })
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  const p = await ctx.newPage()
  const imgs = new Set()
  p.on('request', (r) => { if (r.resourceType() === 'image') imgs.add(new URL(r.url()).pathname) })
  await p.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
  const h = await p.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < h; y += 500) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(90) }
  await p.waitForTimeout(2500)

  // ¿Quién monta esas imágenes en el DOM?
  const dom = await p.evaluate((ids) => {
    const out = {}
    for (const id of ids) {
      out[id] = [...document.querySelectorAll('img')]
        .filter((i) => (i.getAttribute('src') || '').includes(`/${id}/`))
        .map((i) => {
          const sec = i.closest('section[id^="prenda-"]')
          const host = sec ? `ficha ${sec.id}` : (i.closest('[data-open-frac]') ? 'cine V7.0' : 'otro')
          return `${host} :: ${i.getAttribute('src').split('/').pop()} (loading=${i.loading}, complete=${i.complete})`
        })
    }
    return out
  }, SEALED)

  console.log('Modo scheduled — prendas selladas: ' + SEALED.join(', ') + '\n')
  for (const id of SEALED) {
    const inHtml = [...new Set((doc.match(new RegExp(`/reverenza/assets/${id}/[a-z0-9-]+\.webp`, 'g')) || []))]
    const net = [...imgs].filter((u) => u.includes(`/assets/${id}/`))
    console.log(`${id}`)
    console.log(`  HTML estático : ${inHtml.length} rutas → ${inHtml.map((u) => u.split('/').pop()).join(', ') || 'ninguna'}`)
    console.log(`  nombre en HTML: ${(doc.match(new RegExp(id === 'cortes' ? 'Cortes' : 'Mesh negra', 'g')) || []).length} apariciones`)
    console.log(`  red (descargas): ${net.length} → ${net.map((u) => u.split('/').pop()).join(', ') || 'ninguna'}`)
    console.log(`  DOM           : ${dom[id].length ? '\n      ' + dom[id].join('\n      ') : 'ninguna'}`)
  }
  await b.close()
})()
