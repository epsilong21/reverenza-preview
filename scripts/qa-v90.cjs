const { chromium } = require('playwright')
const U = 'http://localhost:4126/'
;(async () => {
  const b = await chromium.launch()
  const out = {}
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } })
    const bad = [], err = []
    p.on('console', m => m.type() === 'error' && err.push(m.text()))
    p.on('pageerror', e => err.push('pageerror: ' + e.message))
    p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()))
    p.on('requestfailed', r => bad.push('FAIL ' + r.url()))
    await p.goto(U, { waitUntil: 'networkidle' })
    const H = await p.evaluate(() => document.body.scrollHeight)
    for (let y = 0; y < 1; y += 0.1) { await p.evaluate(f => scrollTo(0, document.body.scrollHeight * f), y); await p.waitForTimeout(220) }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300)
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (w === 1440) {
      await p.evaluate(() => document.getElementById('prenda-07')?.scrollIntoView())
      await p.waitForTimeout(900)
      await p.screenshot({ path: 'docs/qa-v90/unrevealed-1440.png' })
      await p.evaluate(() => document.getElementById('prenda-crucifixion')?.scrollIntoView())
      await p.waitForTimeout(900)
      await p.screenshot({ path: 'docs/qa-v90/plate-1440.png' })
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500)
      await p.screenshot({ path: 'docs/qa-v90/apertura-1440.png' })
    }
    out[w] = { overflow: ov, height: H, errors: err.slice(0, 4), bad: bad.slice(0, 4) }
    await p.close()
  }
  console.log(JSON.stringify(out, null, 1))
  await b.close()
})()
