'use strict'
// Aísla qué capa del stage produce una línea horizontal: la oculta y mide el salto por fila.
const { chromium } = require('playwright')
const sharp = require('sharp')

const URL = (process.env.QA_BASE || 'http://localhost:4101') + '/motion-lab/reverenza-v70.html'
const LAYERS = ['skyA', 'skyB', 'lightLayer', 'stageCeiling', 'stageFloor', 'stageSides', 'artOverlay', 'groundShadow', 'garmentInfo', 'numeral', 'fresco', 'glow']

async function seamRow(buf) {
  const { data, info } = await sharp(buf).greyscale().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const px = (x, y) => data[y * width + x]
  let best = 0, by = -1
  for (let y = 90; y < height - 3; y++) {
    let pos = 0, neg = 0
    for (let x = 0; x < width; x += 2) {
      const d = px(x, y + 1) - px(x, y)
      const m = Math.max(Math.abs(px(x, y) - px(x, y - 1)), Math.abs(px(x, y + 2) - px(x, y + 1)), 0.5)
      if (Math.abs(d) >= 3 && Math.abs(d) >= 2.5 * m) { if (d > 0) pos++; else neg++ }
    }
    const f = Math.max(pos, neg) / Math.ceil(width / 2)
    if (f > best) { best = f; by = y }
  }
  return { seam: +best.toFixed(3), y: by }
}

;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.goto(URL, { waitUntil: 'networkidle' })
  const op = parseFloat(process.env.QA_OP || '1')
  await p.evaluate((op) => {
    const o = document.querySelector('[data-open-frac]')
    const f = parseFloat(o.dataset.openFrac)
    scrollTo({ top: op * f * (o.scrollHeight - innerHeight), behavior: 'instant' })
  }, op)
  await p.waitForTimeout(1200)
  console.log('base', JSON.stringify(await seamRow(await p.screenshot())))
  for (const l of LAYERS) {
    await p.addStyleTag({ content: `[class*="${l}"]{visibility:hidden!important}` }).then((h) => h.evaluate((n) => (n.id = 'qa-hide')))
    await p.waitForTimeout(150)
    console.log('hide', l, JSON.stringify(await seamRow(await p.screenshot())))
    await p.evaluate(() => document.getElementById('qa-hide').remove())
  }
  await b.close()
})()
