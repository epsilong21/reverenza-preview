'use strict'
// Extrae fotogramas de un MP4 con Chrome y compone una hoja de contacto.
const { chromium } = require('playwright')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')

const file = process.argv[2]
const step = parseFloat(process.argv[3] || '0.5')
const out  = process.argv[4]

;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const p = await b.newPage()
  await p.route('http://qa.local/**', (r) =>
    r.fulfill(r.request().url().endsWith('.mp4') ? { body: fs.readFileSync(file), contentType: file.endsWith('.webm') ? 'video/webm' : 'video/mp4' }
      : { body: '<!doctype html><body></body>', contentType: 'text/html' }))
  await p.goto('http://qa.local/index.html')
  const frames = await p.evaluate(async (step) => {
    const v = document.createElement('video')
    v.src = 'http://qa.local/in.mp4'
    v.muted = true
    await new Promise((r) => (v.onloadeddata = r))
    const w = 320, h = Math.round((v.videoHeight / v.videoWidth) * 320)
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const g = c.getContext('2d')
    // Reproducción real (no seek): fiel a lo que vería un reproductor con MP4 fragmentado.
    const res = []
    let next = 0
    await new Promise((resolve) => {
      const onFrame = (_now, meta) => {
        if (meta.mediaTime + 1e-3 >= next) {
          g.drawImage(v, 0, 0, w, h)
          res.push({ t: meta.mediaTime, d: c.toDataURL('image/jpeg', 0.8) })
          next += step
        }
        if (!v.ended) v.requestVideoFrameCallback(onFrame)
      }
      v.requestVideoFrameCallback(onFrame)
      v.onended = resolve
      v.play()
    })
    return { res, w, h, dur: v.duration, vw: v.videoWidth, vh: v.videoHeight }
  }, step)
  await b.close()
  const cols = frames.w > frames.h ? 8 : 14
  const lh = 18
  const comps = []
  frames.res.forEach((f, i) => {
    const x = (i % cols) * (frames.w + 4), y = Math.floor(i / cols) * (frames.h + lh + 4)
    comps.push({ input: Buffer.from(f.d.split(',')[1], 'base64'), left: x, top: y + lh })
    comps.push({ input: Buffer.from(`<svg width="${frames.w}" height="${lh}"><text x="4" y="13" font-family="monospace" font-size="12" fill="#e8dcc0">${f.t.toFixed(1)}s</text></svg>`), left: x, top: y })
  })
  const rows = Math.ceil(frames.res.length / cols)
  await sharp({ create: { width: cols * (frames.w + 4), height: rows * (frames.h + lh + 4), channels: 3, background: '#000' } })
    .composite(comps).jpeg({ quality: 82 }).toFile(out)
  console.log(path.basename(file), `${frames.vw}x${frames.vh}`, frames.dur.toFixed(1) + 's', frames.res.length, 'frames')
})()

