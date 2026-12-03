/**
 * REVERENZA V7.0 — vídeo de la transición (lento, rápido, invertido, detenido) → MP4.
 * Captura determinista: reloj falso de Playwright (rAF incluido), 30 fps exactos,
 * guion de rueda en pasos de 100 px. Chrome codifica los fotogramas a H.264.
 */
'use strict'
const { chromium } = require('playwright')
const path = require('path')
const fs = require('fs')
const { execFileSync } = require('child_process')

const BASE  = process.env.QA_BASE || 'http://localhost:4101'
const ROUTE = '/motion-lab/reverenza-v70.html'
const OUT   = path.join(__dirname, '..', 'docs', 'qa-v70')
const FPS   = 30
const DT    = 1000 / FPS

// [destino (progreso de apertura; >1 = unidades de Blake), ms entre pasos de rueda, pausa posterior ms]
const SCRIPT = [
  [1.15, 140, 1200], // lento: toda la apertura hasta Blake asentado
  [0,     18, 900],  // rápido invertido hasta el inicio
  [0.68,  22, 1800], // rápido hacia delante y detenido en plena transición
  [0.35, 120, 700],  // invertido lento a través de la aparición
  [1.3,   70, 1500], // continúa hasta Blake
]

function plan(pxFor) {
  const ys = []
  let y = 0, t = 0
  const hold = (ms) => { for (let e = 0; e < ms; e += DT) ys.push(y) }
  hold(800)
  for (const [op, step, pause] of SCRIPT) {
    const target = pxFor(op)
    let nextStep = 0
    t = 0
    while (Math.abs(target - y) >= 1) {
      if (t >= nextStep) { y += Math.sign(target - y) * Math.min(100, Math.abs(target - y)); nextStep += step }
      ys.push(y)
      t += DT
    }
    hold(pause)
  }
  return ys
}

async function capture(browser, vp, slug) {
  const dir = path.join(OUT, 'video-raw', slug)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.clock.install()
  await page.goto(BASE + ROUTE, { waitUntil: 'networkidle' })
  await page.clock.runFor(1500)

  const geo = await page.evaluate(() => {
    const o = document.querySelector('[data-open-frac]')
    return { f: parseFloat(o.dataset.openFrac), total: o.scrollHeight - innerHeight }
  })
  const pxFor = (op) => Math.round((op <= 1 ? op * geo.f : geo.f + ((op - 1) / (9 - 0.14)) * (1 - geo.f)) * geo.total)
  const ys = plan(pxFor)

  for (let i = 0; i < ys.length; i++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), ys[i])
    await page.clock.runFor(DT)
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 })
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
    return { b64: btoa(s), dur: (performance.now() - t0) / 1000 }
  }, { w: vp.width, h: vp.height, n: frames, fps: FPS })
  fs.writeFileSync(mp4, Buffer.from(res.b64, 'base64'))
  // MediaRecorder escribe MP4 fragmentado con duración de cabecera incompleta.
  execFileSync(process.execPath, [path.join(__dirname, 'qa-v70-mp4fix.cjs'), mp4, (frames / FPS).toFixed(3)])
  await page.close()
}

;(async () => {
  const capturer = await chromium.launch({ channel: 'chrome' })
  const encoder  = await chromium.launch({ channel: 'chrome' })
  for (const [slug, vp] of [['v70-desktop-1440', { width: 1440, height: 900 }], ['v70-mobile-390', { width: 390, height: 844 }]]) {
    const { dir, frames } = await capture(capturer, vp, slug)
    const mp4 = path.join(OUT, `${slug}.mp4`)
    await encode(encoder, dir, frames, mp4, vp)
    console.log(slug, frames, 'frames', (frames / FPS).toFixed(1) + 's', (fs.statSync(mp4).size / 1e6).toFixed(1), 'MB')
  }
  await capturer.close()
  await encoder.close()
})()
