const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.goto('http://localhost:4126/', { waitUntil: 'networkidle' })
  for (const id of ['prenda-07', 'prenda-08']) {
    const el = await p.$('#' + id)
    if (!el) { console.log('no', id); continue }
    await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200)
    const box = await el.boundingBox()
    console.log(id, JSON.stringify(box))
    await p.screenshot({ path: `docs/qa-v90/sealed-${id}.png` })
  }
  const txt = await p.$eval('#prenda-07', e => e.innerText.replace(/\n+/g, ' | ').slice(0, 300)).catch(() => 'n/a')
  console.log('TXT:', txt)
  await b.close()
})()
