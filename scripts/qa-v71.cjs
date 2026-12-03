/**
 * REVERENZA V7.1 — QA de integración.
 * Continuidad cine → umbral → lámina, controles Frente/Espalda, navegación,
 * responsive, accesibilidad, consola y peticiones de red.
 * Uso: node scripts/qa-v71.cjs   (QA_BASE por defecto :4100)
 */
'use strict'
const { chromium } = require('playwright')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')

const BASE  = process.env.QA_BASE  || 'http://localhost:4100'
const ROUTE = process.env.QA_ROUTE || '/motion-lab/reverenza-v71'
const OUT   = process.env.QA_OUT   || path.join(__dirname, '..', 'docs', 'qa-v71')
const ONLY  = process.env.QA_ONLY ? process.env.QA_ONLY.split(',') : null

const VIEWPORTS = [
  { slug: 'd1440', w: 1440, h: 900,  full: true },
  { slug: 'm390',  w: 390,  h: 844,  full: true, mobile: true },
  { slug: 'm320',  w: 320,  h: 568,  mobile: true },
  { slug: 't768',  w: 768,  h: 1024 },
  { slug: 'l844',  w: 844,  h: 390,  mobile: true },
  { slug: 'd1920', w: 1920, h: 1080 },
]

/** Salto de luminancia concentrado en una fila y compartido por las columnas = borde horizontal. */
async function seam(buf, navPx) {
  const { data, info } = await sharp(buf).greyscale().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const px = (x, y) => data[y * width + x]
  let best = 0, bestY = -1
  for (let y = navPx + 5; y < height - 3; y++) {
    let pos = 0, neg = 0
    for (let x = 0; x < width; x += 2) {
      const d = px(x, y + 1) - px(x, y)
      const m = Math.max(Math.abs(px(x, y) - px(x, y - 1)), Math.abs(px(x, y + 2) - px(x, y + 1)), 0.5)
      if (Math.abs(d) >= 3 && Math.abs(d) >= 2.5 * m) { if (d > 0) pos++; else neg++ }
    }
    const f = Math.max(pos, neg) / Math.ceil(width / 2)
    if (f > best) { best = f; bestY = y }
  }
  return { seam: +best.toFixed(3), seamY: Math.round((bestY / height) * 100) }
}

async function sheet(frames, file, cols) {
  const tw = 300
  const meta = await sharp(frames[0].file).metadata()
  const th = Math.round((meta.height / meta.width) * tw)
  const lh = 20
  const rows = Math.ceil(frames.length / cols)
  const comps = []
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i]
    const x = (i % cols) * (tw + 6), y = Math.floor(i / cols) * (th + lh + 6)
    comps.push({ input: await sharp(f.file).resize(tw, th).toBuffer(), left: x, top: y + lh })
    const bad = f.seam > 0.5
    comps.push({
      input: Buffer.from(`<svg width="${tw}" height="${lh}"><rect width="100%" height="100%" fill="#111"/><text x="5" y="14" font-family="monospace" font-size="12" fill="${bad ? '#ff6b6b' : '#e8dcc0'}">${f.label}  seam ${f.seam}${bad ? ' !' : ''}</text></svg>`),
      left: x, top: y,
    })
  }
  await sharp({ create: { width: cols * (tw + 6), height: rows * (th + lh + 6), channels: 3, background: '#000' } })
    .composite(comps).jpeg({ quality: 86 }).toFile(file)
}

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome' })
  const reportFile = path.join(OUT, 'qa-report.json')
  const report = ONLY && fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {}

  for (const vp of VIEWPORTS) {
    if (ONLY && !ONLY.includes(vp.slug)) continue
    const dir = path.join(OUT, vp.slug)
    fs.mkdirSync(dir, { recursive: true })
    const ctx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, deviceScaleFactor: 1,
    })
    const page = await ctx.newPage()
    const console_ = []
    const failed = []
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console_.push(`${m.type()}: ${m.text()}`) })
    page.on('pageerror', (e) => console_.push(`pageerror: ${e.message}`))
    page.on('requestfailed', (r) => failed.push(`${r.url()} — ${r.failure()?.errorText}`))
    page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`) })

    await page.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)

    const r = { console: console_, failed }

    // ── Geometría de la página y zona de transición ───────────────────────
    const geo = await page.evaluate(() => {
      const cine = document.querySelector('[data-open-frac]')
      const thr  = document.querySelector('h2#umbral-coleccion')?.closest('div')
      const all  = [...document.querySelectorAll('section[id^="prenda-"]')]
      const yOf  = (el) => el.getBoundingClientRect().top + scrollY
      return {
        cineTop: yOf(cine), cineH: cine.scrollHeight,
        thrTop: thr ? yOf(thr) : null, thrH: thr ? thr.offsetHeight : null,
        p1Top: all[0] ? yOf(all[0]) : null,
        // Límite de la zona de transición: nunca entra en la segunda lámina, cuyo
        // borde con la primera pertenece al sistema editorial, no a la transición.
        p2Top: all[1] ? yOf(all[1]) : null,
        docH: document.documentElement.scrollHeight,
      }
    })
    r.geo = geo

    // ── Continuidad: del final del cine a la primera lámina ───────────────
    const start = geo.cineTop + geo.cineH - vp.h * 1.2
    const end   = Math.min((geo.p1Top ?? geo.docH) + vp.h * 0.6, (geo.p2Top ?? Infinity) - vp.h * 1.05)
    const steps = vp.full ? 24 : 10
    const frames = []
    for (let i = 0; i <= steps; i++) {
      const y = Math.round(start + ((end - start) * i) / steps)
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
      // El stage del cine lleva `transition: background-color 0.9s`: medir antes de que
      // asiente marca un escalón que no existe en un scroll real.
      await page.waitForTimeout(1200)
      const file = path.join(dir, `t${String(i).padStart(2, '0')}.png`)
      const buf = await page.screenshot({ path: file })
      const s = await seam(buf, 80)
      frames.push({ label: `+${i}`, file, ...s })
    }
    await sheet(frames, path.join(OUT, `contact-${vp.slug}.jpg`), vp.w < vp.h ? 9 : 6)
    r.worstSeam = frames.reduce((a, f) => (f.seam > a.seam ? f : a))
    r.worstSeam = { seam: r.worstSeam.seam, seamY: r.worstSeam.seamY, at: r.worstSeam.label }

    // ── Sin desbordamiento horizontal en todo el recorrido ────────────────
    r.overflow = await page.evaluate(() => {
      const d = document.documentElement
      return d.scrollWidth > d.clientWidth ? { scrollWidth: d.scrollWidth, clientWidth: d.clientWidth } : false
    })

    // ── Controles Frente/Espalda en cada lámina revelada ──────────────────
    r.views = await page.evaluate(async () => {
      const out = []
      for (const sec of document.querySelectorAll('section[id^="prenda-"]')) {
        const btns = [...sec.querySelectorAll('button[aria-pressed]')]
        if (!btns.length) { out.push({ id: sec.id, sealed: true }); continue }
        const img = sec.querySelector('img')
        const before = img?.getAttribute('src')
        const pressedBefore = btns.map((b) => b.getAttribute('aria-pressed'))
        btns[1].click()
        await new Promise((r) => setTimeout(r, 420))
        const after = sec.querySelector('img')?.getAttribute('src')
        const pressedAfter = btns.map((b) => b.getAttribute('aria-pressed'))
        btns[0].click()
        await new Promise((r) => setTimeout(r, 300))
        out.push({
          id: sec.id,
          labels: btns.map((b) => b.textContent.trim()),
          changed: !!before && !!after && before !== after,
          aria: pressedBefore.join(',') + ' → ' + pressedAfter.join(','),
          minTouch: btns.every((b) => b.getBoundingClientRect().height >= 44),
        })
      }
      return out
    })

    // ── Numeración visible y accesible ────────────────────────────────────
    r.numbering = await page.evaluate(() => {
      const t = document.body.innerText
      return {
        plates: document.querySelectorAll('section[id^="prenda-"]').length,
        ordinals: [...new Set((t.match(/\b0\d\s*\/\s*0\d\b/g) || []))],
        hasIX: /\bIX\b/.test(t),
        h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
        h2count: document.querySelectorAll('h2').length,
      }
    })

    // ── Las cuatro composiciones editoriales siguen presentes ─────────────
    r.variants = await page.evaluate(() => {
      const v = [...document.querySelectorAll('section[id^="prenda-"]')].map((s) => s.dataset.variant)
      return { perPlate: v, distinct: [...new Set(v)].sort() }
    })

    // ── Navegación: anclas resuelven a secciones reales ───────────────────
    r.nav = await page.evaluate(() => {
      const links = [...document.querySelectorAll('nav a[href^="#"], a.skip-link')]
      return links.map((a) => ({ href: a.getAttribute('href'), target: !!document.querySelector(a.getAttribute('href')) }))
    })

    // ── Accesibilidad: foco visible y recorrido por teclado ───────────────
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    const tabs = []
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab')
      tabs.push(await page.evaluate(() => {
        const a = document.activeElement
        if (!a || a === document.body) return null
        const st = getComputedStyle(a)
        return { tag: a.tagName.toLowerCase(), label: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40), outline: st.outlineStyle !== 'none' || st.boxShadow !== 'none' }
      }))
    }
    r.keyboard = tabs.filter(Boolean)

    report[vp.slug] = r
    console.log(vp.slug, JSON.stringify({
      seam: r.worstSeam, overflow: r.overflow, console: r.console.length, failed: r.failed.length,
      plates: r.numbering.plates, ordinals: r.numbering.ordinals.length, hasIX: r.numbering.hasIX,
      viewsOk: r.views.filter((v) => v.changed).length, sealed: r.views.filter((v) => v.sealed).length,
      variants: r.variants.distinct,
    }))
    await ctx.close()
  }

  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2))
  await browser.close()
})()
