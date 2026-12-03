/**
 * REVERENZA V7.0 — QA visual de la secuencia apertura → Blake Ancient.
 * Capturas por progreso (2.5 %), métricas de plano/borde horizontal y hojas de contacto.
 * Uso: node scripts/qa-v70.cjs   (servidor estático en QA_BASE, por defecto :4101)
 */
'use strict'
const { chromium } = require('playwright')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')

const BASE  = process.env.QA_BASE  || 'http://localhost:4101'
const ROUTE = process.env.QA_ROUTE || '/motion-lab/reverenza-v70.html'
const OUT   = process.env.QA_OUT   || path.join(__dirname, '..', 'docs', 'qa-v70')
const ONLY  = process.env.QA_ONLY ? process.env.QA_ONLY.split(',') : null

const FULL = Array.from({ length: 41 }, (_, i) => +(i * 0.025).toFixed(3))
const POST = [1.03, 1.06, 1.1, 1.2, 1.3, 1.45]
const KEY  = [0, 0.3, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1, 1.1]

const VIEWPORTS = [
  { slug: 'd1440', w: 1440, h: 900,  steps: [...FULL, ...POST] },
  { slug: 'm390',  w: 390,  h: 844,  steps: [...FULL, ...POST], mobile: true },
  { slug: 'm320',  w: 320,  h: 568,  steps: KEY, mobile: true },
  { slug: 't768',  w: 768,  h: 1024, steps: KEY },
  { slug: 'l844',  w: 844,  h: 390,  steps: KEY, mobile: true },
  { slug: 'd1920', w: 1920, h: 1080, steps: KEY },
  { slug: 'rm1440', w: 1440, h: 900, steps: KEY, reduced: true },
  { slug: 'rm390',  w: 390,  h: 844, steps: KEY, reduced: true, mobile: true },
]

async function seek(page, op) {
  await page.evaluate((op) => {
    const outer = document.querySelector('[data-open-frac]')
    const f     = parseFloat(outer.dataset.openFrac)
    const total = outer.scrollHeight - innerHeight
    const top   = outer.getBoundingClientRect().top + scrollY
    const p     = op <= 1 ? op * f : f + ((op - 1) / (9 - 0.14)) * (1 - f)
    scrollTo({ top: top + p * total, behavior: 'instant' })
  }, op)
  await page.waitForTimeout(800)
}

async function metrics(buf, navPx) {
  const raw = await sharp(buf).greyscale().raw().toBuffer({ resolveWithObject: true })
  const { data, info } = raw
  const { width, height } = info
  const skip = navPx + 4
  const px = (x, y) => data[y * width + x]

  // Borde horizontal: salto de luminancia concentrado en una sola fila (no un degradado)
  // y compartido por la mayoría de columnas, en el mismo sentido.
  let seam = 0, seamY = -1
  for (let y = skip + 1; y < height - 3; y++) {
    let pos = 0, neg = 0
    for (let x = 0; x < width; x += 2) {
      const d    = px(x, y + 1) - px(x, y)
      const prev = Math.abs(px(x, y) - px(x, y - 1))
      const next = Math.abs(px(x, y + 2) - px(x, y + 1))
      if (Math.abs(d) >= 3 && Math.abs(d) >= 2.5 * Math.max(prev, next, 0.5)) {
        if (d > 0) pos++
        else neg++
      }
    }
    const f = Math.max(pos, neg) / Math.ceil(width / 2)
    if (f > seam) { seam = f; seamY = y }
  }

  const W = 360
  const small = await sharp(buf).greyscale().resize({ width: W }).raw().toBuffer({ resolveWithObject: true })
  const sd8 = small.data, sw = small.info.width, sh = small.info.height
  const sskip = Math.ceil((skip / height) * sh)
  const spx = (x, y) => sd8[y * sw + x]

  // Superficie plana: bloques 8×8 casi sin varianza.
  let flat = 0, blocks = 0, sum = 0, sum2 = 0, n = 0
  for (let by = sskip; by + 8 <= sh; by += 8) {
    for (let bx = 0; bx + 8 <= sw; bx += 8) {
      let s = 0, s2 = 0
      for (let y = by; y < by + 8; y++) for (let x = bx; x < bx + 8; x++) { const v = spx(x, y); s += v; s2 += v * v }
      const m = s / 64, sd = Math.sqrt(Math.max(0, s2 / 64 - m * m))
      if (sd < 0.9) flat++
      blocks++
      sum += s; sum2 += s2; n += 64
    }
  }
  const mean = sum / n
  return {
    seam: +seam.toFixed(3),
    seamY: Math.round((seamY / height) * 100),
    // seam > 0.5 = borde horizontal que cruza más de media pantalla
    flatFrac: +(flat / blocks).toFixed(3),
    std: +Math.sqrt(sum2 / n - mean * mean).toFixed(1),
  }
}

async function contactSheet(frames, file, cols) {
  const tw = 300
  const first = await sharp(frames[0].file).metadata()
  const th = Math.round((first.height / first.width) * tw)
  const lh = 22
  const rows = Math.ceil(frames.length / cols)
  const composites = []
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i]
    const x = (i % cols) * (tw + 6), y = Math.floor(i / cols) * (th + lh + 6)
    composites.push({ input: await sharp(f.file).resize(tw, th).toBuffer(), left: x, top: y + lh })
    const label = f.op <= 1 ? `${(f.op * 100).toFixed(1)}%` : `Blake +${((f.op - 1) * 100).toFixed(0)}%u`
    const flag = f.m.seam > 0.5 || f.m.flatFrac > 0.5 ? ' !' : ''
    composites.push({
      input: Buffer.from(`<svg width="${tw}" height="${lh}"><rect width="100%" height="100%" fill="#111"/><text x="6" y="16" font-family="monospace" font-size="13" fill="${flag ? '#ff6b6b' : '#e8dcc0'}">${label}  seam ${f.m.seam} flat ${f.m.flatFrac}${flag}</text></svg>`),
      left: x, top: y,
    })
  }
  await sharp({ create: { width: cols * (tw + 6), height: rows * (th + lh + 6), channels: 3, background: '#000' } })
    .composite(composites).jpeg({ quality: 86 }).toFile(file)
}

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome' })
  const reportFile = path.join(OUT, 'qa-report.json')
  const report = ONLY && fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {}

  // Control positivo: V6.2 (ruta v61) tiene una costura conocida durante la salida del sticky.
  if (process.env.QA_CONTROL) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(BASE + '/motion-lab/reverenza-v61.html', { waitUntil: 'networkidle' })
    for (const y of [0, 1197, 1350, 1530, 1710]) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
      await page.waitForTimeout(1500)
      const buf = await page.screenshot({ path: path.join(OUT, `control-v62-${y}.png`) })
      console.log('control v6.2 scroll', y, JSON.stringify(await metrics(buf, 80)))
    }
    await page.close()
  }

  for (const vp of VIEWPORTS) {
    if (ONLY && !ONLY.includes(vp.slug)) continue
    const dir = path.join(OUT, vp.slug)
    fs.mkdirSync(dir, { recursive: true })
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, deviceScaleFactor: 1, reducedMotion: vp.reduced ? 'reduce' : 'no-preference' })
    const page = await ctx.newPage()
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`) })
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    await page.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)

    const frames = []
    let overflow = false
    let titleWrapped = false
    for (const op of vp.steps) {
      await seek(page, op)
      const file = path.join(dir, `${vp.slug}-${op <= 1 ? String(Math.round(op * 1000)).padStart(4, '0') : 'post' + Math.round((op - 1) * 100)}.png`)
      const buf = await page.screenshot({ path: file })
      const m = await metrics(buf, 80)
      const [ov, wrapped] = await page.evaluate(() => {
        const h1 = document.querySelector('h1')
        const fs = parseFloat(getComputedStyle(h1).fontSize)
        return [document.documentElement.scrollWidth > document.documentElement.clientWidth, h1.offsetHeight > fs * 1.3]
      })
      overflow = overflow || ov
      titleWrapped = titleWrapped || wrapped
      frames.push({ op, file, m })
    }
    await contactSheet(frames, path.join(OUT, `contact-${vp.slug}.jpg`), vp.w < vp.h ? 9 : 6)
    report[vp.slug] = {
      overflow,
      titleWrapped,
      errors,
      worstSeam: frames.reduce((a, f) => (f.m.seam > a.m.seam ? f : a)).m,
      worstSeamAt: frames.reduce((a, f) => (f.m.seam > a.m.seam ? f : a)).op,
      worstFlat: Math.max(...frames.map((f) => f.m.flatFrac)),
      worstFlatAt: frames.reduce((a, f) => (f.m.flatFrac > a.m.flatFrac ? f : a)).op,
      frames: frames.map((f) => ({ op: f.op, ...f.m })),
    }
    console.log(vp.slug, JSON.stringify({ overflow, titleWrapped, errors: errors.length, worstSeam: report[vp.slug].worstSeam, at: report[vp.slug].worstSeamAt, worstFlat: report[vp.slug].worstFlat, flatAt: report[vp.slug].worstFlatAt }))
    await ctx.close()
  }

  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2))
  await browser.close()
})()
