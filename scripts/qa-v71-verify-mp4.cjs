'use strict'
// Comprueba que los MP4 entregables se reproducen enteros y extrae fotogramas reales.
const { chromium } = require('playwright')
const sharp = require('sharp')
const fs = require('fs'), path = require('path')
const OUT = path.join(__dirname, '..', 'docs', 'qa-v71')

;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  for (const slug of ['v71-desktop-1440', 'v71-mobile-390']) {
    const file = path.join(OUT, slug + '.mp4')
    const p = await b.newPage()
    await p.route('http://v.local/**', (r) =>
      r.request().url().endsWith('.mp4')
        ? r.fulfill({ body: fs.readFileSync(file), contentType: 'video/mp4' })
        : r.fulfill({ body: '<!doctype html><body></body>', contentType: 'text/html' }))
    await p.goto('http://v.local/i.html')
    const res = await p.evaluate(async () => {
      const v = document.createElement('video')
      v.src = 'http://v.local/x.mp4'; v.muted = true
      document.body.append(v)
      await new Promise((r) => (v.onloadedmetadata = r))
      const marks = [0.03, 0.12, 0.22, 0.31, 0.39, 0.47, 0.57, 0.69, 0.81, 0.93]
      const shots = []
      const c = document.createElement('canvas')
      c.width = v.videoWidth; c.height = v.videoHeight
      const g = c.getContext('2d')
      let i = 0, n = 0, last = 0
      await new Promise((done) => {
        // Tras `ended` ya no se presentan fotogramas: rVFC deja de dispararse.
        v.onended = done
        const cb = () => {
          n++
          last = v.currentTime / v.duration   // currentTime, no recuento: a 6x rVFC salta fotogramas
          while (i < marks.length && last >= marks[i]) {
            g.drawImage(v, 0, 0); shots.push({ at: +last.toFixed(3), png: c.toDataURL('image/jpeg', 0.9) }); i++
          }
          if (i >= marks.length) { v.pause(); done() } else v.requestVideoFrameCallback(cb)
        }
        v.requestVideoFrameCallback(cb)
        v.playbackRate = 6; v.play()
      })
      return { dur: +v.duration.toFixed(2), w: v.videoWidth, h: v.videoHeight, frames: n, reached: +last.toFixed(3), shots }
    })
    const cols = 5, tw = 300, th = Math.round((res.h / res.w) * 300)
    const comps = []
    for (let i = 0; i < res.shots.length; i++) {
      const buf = Buffer.from(res.shots[i].png.split(',')[1], 'base64')
      const x = (i % cols) * (tw + 4), y = Math.floor(i / cols) * (th + 22)
      comps.push({ input: await sharp(buf).resize(tw, th).toBuffer(), left: x, top: y + 18 })
      comps.push({ input: Buffer.from(`<svg width="${tw}" height="18"><rect width="100%" height="100%" fill="#111"/><text x="4" y="13" font-family="monospace" font-size="11" fill="#e8dcc0">${(res.shots[i].at * 100).toFixed(0)}%  ${(res.shots[i].at * res.dur).toFixed(1)}s</text></svg>`), left: x, top: y })
    }
    await sharp({ create: { width: cols * (tw + 4), height: Math.ceil(res.shots.length / cols) * (th + 22), channels: 3, background: '#000' } })
      .composite(comps).jpeg({ quality: 88 }).toFile(path.join(OUT, `verify-${slug}.jpg`))
    console.log(slug, JSON.stringify({ dur: res.dur, dim: `${res.w}x${res.h}`, reached: res.reached, shots: res.shots.length, size: (fs.statSync(file).size / 1e6).toFixed(1) + 'MB' }))
    await p.close()
  }
  await b.close()
})()
