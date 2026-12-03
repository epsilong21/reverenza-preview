'use strict'
// Comprueba la duración real de un MP4 reproduciéndolo hasta el final.
const { chromium } = require('playwright')
const fs = require('fs')
const file = process.argv[2]
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const p = await b.newPage()
  await p.route('http://qa.local/**', (r) =>
    r.fulfill(r.request().url().endsWith('.mp4')
      ? { body: fs.readFileSync(file), contentType: 'video/mp4' }
      : { body: '<!doctype html><body></body>', contentType: 'text/html' }))
  await p.goto('http://qa.local/index.html')
  const r = await p.evaluate(async () => {
    const v = document.createElement('video')
    v.src = 'http://qa.local/in.mp4'
    v.muted = true
    await new Promise((res) => (v.onloadedmetadata = res))
    const meta = v.duration
    v.playbackRate = 4
    await v.play()
    await new Promise((res) => (v.onended = res))
    return { meta, played: v.currentTime, dur: v.duration }
  })
  console.log(JSON.stringify(r))
  await b.close()
})()
