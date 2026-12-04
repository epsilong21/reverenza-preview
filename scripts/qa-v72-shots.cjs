'use strict'
// Capturas: hueco sellado en el cine, lámina sellada y una lámina publicada (comparación con V7.1).
const { chromium } = require('playwright')
const path = require('path')
const OUT = path.join(__dirname, '..', 'docs', 'qa-v73')

;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  for (const [W, H, tag] of [[1440, 900, 'd1440'], [390, 844, 'm390']]) {
    const p = await b.newPage({ viewport: { width: W, height: H }, isMobile: W < 500, hasTouch: W < 500 })
    await p.goto(`http://localhost:4103/motion-lab/${process.env.RELEASE_ROUTE ?? 'reverenza-v73'}`, { waitUntil: 'networkidle' })
    await p.waitForTimeout(1500)

    const geo = await p.evaluate(() => {
      const c = document.querySelector('[data-open-frac]')
      const of_ = Number(c.dataset.openFrac)
      const top = c.getBoundingClientRect().top + scrollY
      const total = c.scrollHeight - innerHeight
      // progreso p → y.  p = of + (g - 0.14)/(9 - 0.14) * (1 - of)
      const yAt = (g) => top + total * (of_ + ((g - 0.14) / (9 - 0.14)) * (1 - of_))
      return { y7: yAt(6.5), y8: yAt(7.5), y1: yAt(0.5) }
    })

    for (const [key, y] of [['cine-prenda-01', geo.y1], ['cine-hueco-07', geo.y7], ['cine-hueco-08', geo.y8]]) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), Math.round(y))
      await p.waitForTimeout(1400)
      await p.screenshot({ path: path.join(OUT, `${tag}-${key}.png`) })
    }

    for (const id of ['prenda-07', 'prenda-blake-ancient']) {
      await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'start', behavior: 'instant' }), id)
      await p.waitForTimeout(1200)
      await p.screenshot({ path: path.join(OUT, `${tag}-ficha-${id}.png`) })
    }
    await p.close()
  }
  await b.close()
  console.log('capturas en docs/qa-v72')
})()
