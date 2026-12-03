'use strict'
/**
 * V7.1 — movimiento reducido y scroll bidireccional.
 *  A) prefers-reduced-motion: reduce → todo visible, sin costura, sin desbordamiento.
 *  B) bajada y subida por la transición: la costura y el estado del cine se reproducen
 *     en ambos sentidos (histéresis = discontinuidad).
 */
const { chromium } = require('playwright')
const sharp = require('sharp')
const BASE = process.env.QA_BASE || 'http://localhost:4100'
const ROUTE = '/motion-lab/reverenza-v71'

async function seam(buf) {
  const { data, info } = await sharp(buf).greyscale().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const px = (x, y) => data[y * width + x]
  let best = 0, bestY = -1
  for (let y = 85; y < height - 3; y++) {
    let pos = 0, neg = 0
    for (let x = 0; x < width; x += 2) {
      const d = px(x, y + 1) - px(x, y)
      const m = Math.max(Math.abs(px(x, y) - px(x, y - 1)), Math.abs(px(x, y + 2) - px(x, y + 1)), 0.5)
      if (Math.abs(d) >= 3 && Math.abs(d) >= 2.5 * m) { if (d > 0) pos++; else neg++ }
    }
    const f = Math.max(pos, neg) / Math.ceil(width / 2)
    if (f > best) { best = f; bestY = y }
  }
  return { seam: +best.toFixed(3), y: Math.round((bestY / height) * 100) }
}

const state = () => {
  const c = document.querySelector('[data-open-frac]')
  const st = c.querySelector('[class*="stage"]')
  const cs = getComputedStyle(st)
  return {
    bg: cs.backgroundColor,
    figS: cs.getPropertyValue('--fig-s').trim(),
    figF: cs.getPropertyValue('--fig-f').trim(),
    op: cs.getPropertyValue('--op').trim(),
  }
}

;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })

  for (const rm of ['reduce', 'no-preference']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: rm === 'reduce' ? 'reduce' : 'no-preference' })
    const p = await ctx.newPage()
    const errs = []
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
    p.on('pageerror', (e) => errs.push(e.message))
    await p.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
    await p.waitForTimeout(1200)
    const geo = await p.evaluate(() => {
      const c = document.querySelector('[data-open-frac]')
      const p1 = document.querySelector('section[id^="prenda-"]')
      const yOf = (e) => e.getBoundingClientRect().top + scrollY
      return { cineEnd: yOf(c) + c.scrollHeight, p1: yOf(p1), docH: document.documentElement.scrollHeight }
    })
    // Visibilidad del contenido esencial con movimiento reducido.
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), geo.cineEnd - 400)
    await p.waitForTimeout(1600)
    const vis = await p.evaluate(() => {
      const nums = [...document.querySelectorAll('h2#umbral-coleccion ~ ul li, ul li')].filter((li) => /^(I|II|III|IV|V|VI|VII|VIII)$/.test(li.textContent.trim()))
      const titles = [...document.querySelectorAll('section[id^="prenda-"] h2')]
      const hidden = (e) => { const s = getComputedStyle(e); return +s.opacity < 0.05 || s.visibility === 'hidden' || s.display === 'none' }
      return {
        numerals: nums.length, numeralsHidden: nums.filter(hidden).length,
        plateTitles: titles.length, titlesHidden: titles.filter(hidden).length,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      }
    })
    const s = await seam(await p.screenshot())
    console.log(`reducedMotion=${rm}  ${JSON.stringify({ ...vis, ...s, errors: errs.length })}`)
    await ctx.close()
  }

  // ── B) Bidireccional ────────────────────────────────────────────────────────
  for (const [W, H] of [[1440, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 500, hasTouch: W < 500 })
    const p = await ctx.newPage()
    const errs = []
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
    p.on('pageerror', (e) => errs.push(e.message))
    await p.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
    await p.waitForTimeout(1200)
    const geo = await p.evaluate(() => {
      const c = document.querySelector('[data-open-frac]')
      const p1 = document.querySelector('section[id^="prenda-"]')
      const yOf = (e) => e.getBoundingClientRect().top + scrollY
      return { cineTop: yOf(c), cineEnd: yOf(c) + c.scrollHeight, p1: yOf(p1) }
    })
    const stops = []
    for (let i = 0; i <= 8; i++) stops.push(Math.round(geo.cineEnd - H * 1.4 + ((H * 1.4 + (geo.p1 - geo.cineEnd) + H * 0.4) * i) / 8))
    const read = async () => {
      await p.waitForTimeout(1300)
      return { ...(await seam(await p.screenshot())), ...(await p.evaluate(state)) }
    }
    const down = [], up = []
    for (const y of stops) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); down.push(await read()) }
    for (const y of [...stops].reverse()) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); up.unshift(await read()) }
    const dSeam = Math.max(...down.map((d) => d.seam), ...up.map((d) => d.seam))
    const mismatch = down.map((d, i) => (d.bg !== up[i].bg || d.figS !== up[i].figS ? `${i}: ↓${d.bg}/${d.figS} ↑${up[i].bg}/${up[i].figS}` : null)).filter(Boolean)
    console.log(`bidireccional ${W}x${H}  maxSeam=${dSeam.toFixed(3)}  histeresis=${mismatch.length ? JSON.stringify(mismatch) : 'ninguna'}  errors=${errs.length}`)
    // Subida completa hasta arriba: el cine debe volver a su estado inicial.
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await p.waitForTimeout(1600)
    console.log(`   vuelta a y=0: ${JSON.stringify(await p.evaluate(state))}`)
    await ctx.close()
  }
  await b.close()
})()
