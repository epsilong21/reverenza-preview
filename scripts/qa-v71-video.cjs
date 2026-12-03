/**
 * REVERENZA V7.1 — grabación completa (cine → umbral → ocho láminas) en MP4.
 * Captura determinista con reloj falso a 30 fps; Chrome codifica H.264.
 * Recorrido: descenso completo, ascenso por la transición y vuelta a bajar.
 */
'use strict'
const { chromium } = require('playwright')
const path = require('path')
const fs = require('fs')
const { execFileSync } = require('child_process')

const BASE  = process.env.QA_BASE || 'http://localhost:4100'
const ROUTE = '/motion-lab/reverenza-v71'
const OUT   = path.join(__dirname, '..', 'docs', 'qa-v71')
const FPS   = 30
const DT    = 1000 / FPS

async function capture(browser, vp, slug) {
  const dir = path.join(OUT, 'video-raw', slug)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.clock.install()
  await page.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
  await page.clock.runFor(2000)

  const geo = await page.evaluate(() => {
    const c = document.querySelector('[data-open-frac]')
    const p1 = document.querySelector('section[id^="prenda-"]')
    return {
      cineEnd: c.getBoundingClientRect().top + scrollY + c.scrollHeight,
      p1Top: p1.getBoundingClientRect().top + scrollY,
      docH: document.documentElement.scrollHeight,
    }
  })
  const maxY = geo.docH - vp.height

  // [destino px, px por fotograma, pausa en fotogramas]
  const plan = [
    [geo.cineEnd - vp.height * 1.6, 26, 12],   // apertura y secuencia, en marcha
    [geo.p1Top + vp.height * 0.35, 7, 30],     // transición al detalle: cine → umbral → lámina I
    [geo.cineEnd - vp.height * 1.1, 11, 24],   // ascenso: la transición en sentido inverso
    [geo.p1Top + vp.height * 0.2, 9, 18],      // de nuevo hacia abajo
    [maxY, 30, 36],                            // resto de láminas hasta el pie
  ]

  const ys = []
  let y = 0
  for (let i = 0; i < 24; i++) ys.push(0)
  for (const [target, step, hold] of plan) {
    const t = Math.max(0, Math.min(maxY, Math.round(target)))
    while (Math.abs(t - y) >= 1) { y += Math.sign(t - y) * Math.min(step, Math.abs(t - y)); ys.push(y) }
    for (let i = 0; i < hold; i++) ys.push(y)
  }

  for (let i = 0; i < ys.length; i++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), ys[i])
    await page.clock.runFor(DT)
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 90 })
  }
  await ctx.close()
  return { dir, frames: ys.length }
}

async function encode(browser, dir, frames, mp4, vp) {
  const page = await browser.newPage()
  await page.route('http://qa.local/**', (route) => {
    const name = route.request().url().split('/').pop()
    return name.endsWith('.jpg')
      ? route.fulfill({ body: fs.readFileSync(path.join(dir, name)), contentType: 'image/jpeg' })
      : route.fulfill({ body: '<!doctype html><body></body>', contentType: 'text/html' })
  })
  await page.goto('http://qa.local/index.html')
  const res = await page.evaluate(async ({ w, h, n, fps }) => {
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    const g = c.getContext('2d')
    const stream = c.captureStream(0)
    const track = stream.getVideoTracks()[0]
    const rec = new MediaRecorder(stream, { mimeType: 'video/mp4;codecs=avc1.640028', videoBitsPerSecond: 10_000_000 })
    const chunks = []
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    const done = new Promise((r) => (rec.onstop = r))
    const load = (i) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = `http://qa.local/f${String(i).padStart(5, '0')}.jpg` })
    let next = load(0)
    rec.start(1000)
    const t0 = performance.now()
    for (let i = 0; i < n; i++) {
      const im = await next
      if (i + 1 < n) next = load(i + 1)
      const wait = t0 + i * (1000 / fps) - performance.now()
      if (wait > 0) await new Promise((r) => setTimeout(r, wait))
      g.drawImage(im, 0, 0, w, h)
      track.requestFrame()
    }
    await new Promise((r) => setTimeout(r, 1000 / fps))
    rec.stop()
    await done
    const buf = new Uint8Array(await new Blob(chunks, { type: 'video/mp4' }).arrayBuffer())
    let s = ''
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000))
    return btoa(s)
  }, { w: vp.width, h: vp.height, n: frames, fps: FPS })
  fs.writeFileSync(mp4, Buffer.from(res, 'base64'))
  execFileSync(process.execPath, [path.join(__dirname, 'qa-v70-mp4fix.cjs'), mp4, (frames / FPS).toFixed(3)])
  await page.close()
}

;(async () => {
  const capturer = await chromium.launch({ channel: 'chrome' })
  const encoder  = await chromium.launch({ channel: 'chrome' })
  for (const [slug, vp] of [['v71-desktop-1440', { width: 1440, height: 900 }], ['v71-mobile-390', { width: 390, height: 844 }]]) {
    const { dir, frames } = await capture(capturer, vp, slug)
    const mp4 = path.join(OUT, `${slug}.mp4`)
    await encode(encoder, dir, frames, mp4, vp)
    console.log(slug, frames, 'frames', (frames / FPS).toFixed(1) + 's', (fs.statSync(mp4).size / 1e6).toFixed(1), 'MB')
  }
  await capturer.close()
  await encoder.close()
})()
