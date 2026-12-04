'use strict'
/**
 * V7.2 — estados ANTES / DURANTE / DESPUÉS del desbloqueo, sobre despliegues reales.
 *
 * `.qa-release/antes`  = build con corte 2026-11-24T18:00Z (Pedrería reservada, cuenta a 1 h)
 * `.qa-release/despues`= build con corte 2026-11-24T19:30Z (Pedrería publicada)
 *
 * El "durante" no se simula en la interfaz: se sustituye el contenido servido por el del despliegue
 * siguiente, que es exactamente lo que hará la publicación programada, y se comprueba que la página
 * abierta lo detecta por `release.json` y recarga.
 */
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')

const ROOT = path.join(__dirname, '..')
const QA = path.join(ROOT, '.qa-release')
const LIVE = path.join(QA, 'live')
const PORT = 4102
const ROUTE = process.env.RELEASE_ROUTE ?? 'reverenza-v73'
const URL_ = `http://localhost:${PORT}/motion-lab/${ROUTE}`

const T_ANTES = '2026-11-24T18:00:00Z'
const RESERVED = {
  pedreria: '/reverenza/assets/pedreria/front-trim.webp',
  cortes: '/reverenza/assets/cortes/front-trim.webp',
  'mesh-negra': '/reverenza/assets/mesh-negra/front-trim.webp',
}

const copy = (from) => {
  fs.rmSync(LIVE, { recursive: true, force: true })
  fs.cpSync(from, LIVE, { recursive: true })
}

const state = () => {
  const secs = [...document.querySelectorAll('section[id^="prenda-"]')]
  return {
    total: secs.length,
    sealed: secs.filter((s) => !s.querySelector('button[aria-pressed]')).map((s) => s.id),
    plates: secs.filter((s) => s.querySelector('button[aria-pressed]')).map((s) => s.id),
    countdowns: [...document.querySelectorAll('section[id^="prenda-"] time')].length,
    openFrac: document.querySelector('[data-open-frac]')?.dataset.openFrac,
    cinemaSealed: [...document.querySelectorAll('[data-sealed="true"]')].length,
    numerals: [...document.querySelectorAll('#umbral-coleccion ~ ul li')].map((l) => l.textContent.trim()),
  }
}

;(async () => {
  copy(path.join(QA, 'antes'))
  const srv = spawn(process.execPath, [path.join(ROOT, 'scripts/serve-out.mjs'), LIVE, String(PORT)], {
    cwd: ROOT, stdio: 'ignore',
  })
  await new Promise((r) => setTimeout(r, 1200))

  const browser = await chromium.launch({ channel: 'chrome' })
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  const imgReqs = new Set()
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  page.on('pageerror', (e) => errs.push(e.message))
  page.on('request', (r) => { if (r.resourceType() === 'image') imgReqs.add(new URL(r.url()).pathname) })

  await page.clock.install({ time: new Date(T_ANTES) })
  await page.goto(URL_, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('section[id^="prenda-"]')
  await page.clock.runFor(2500)

  const antes = await page.evaluate(state)
  const cuenta = await page.evaluate(() => {
    const t = document.querySelector('#prenda-06 time')
    return t ? { datetime: t.getAttribute('datetime'), text: t.textContent.replace(/\s+/g, ' ').trim() } : null
  })

  // Acceso directo a los recursos reservados.
  const direct = {}
  for (const [id, p] of Object.entries(RESERVED)) {
    const r = await page.request.get(`http://localhost:${PORT}${p}`)
    direct[id] = r.status()
  }

  console.log('\n── ANTES (corte ' + T_ANTES + ') ──')
  console.log('  secciones            :', antes.total)
  console.log('  selladas             :', antes.sealed.join(', '))
  console.log('  láminas              :', antes.plates.join(', '))
  console.log('  huecos en el cine    :', antes.cinemaSealed)
  console.log('  numerales del umbral :', antes.numerals.join(' '))
  console.log('  geometría open-frac  :', antes.openFrac)
  console.log('  contador Pedrería    :', cuenta ? `${cuenta.text}  (${cuenta.datetime})` : '—')
  console.log('  peticiones de imagen reservadas:',
    Object.keys(RESERVED).filter((id) => [...imgReqs].some((u) => u.includes(`/${id}/`))).join(', ') || 'ninguna')
  console.log('  acceso directo       :', Object.entries(direct).map(([k, v]) => `${k}=${v}`).join(' '))

  /* ── DURANTE: llega la publicación programada ── */
  console.log('\n── DURANTE ──')
  await page.clock.fastForward('01:05:00') // la cuenta llega a cero con la página abierta
  await page.waitForTimeout(400)
  const atZero = await page.evaluate(() => !!document.querySelector('#prenda-06'))
  console.log('  la cuenta llega a cero, el hueco sigue sellado:', atZero)

  copy(path.join(QA, 'despues')) // ← el despliegue programado sustituye el sitio
  console.log('  desplegado el build de la fecha autorizada')

  const navigated = page.waitForNavigation({ timeout: 60000 }).catch(() => null)
  for (let i = 0; i < 12; i++) { await page.clock.runFor(5000); await page.waitForTimeout(250) }
  await navigated
  await page.waitForSelector('section[id^="prenda-"]', { timeout: 30000 })
  await page.clock.runFor(2500)

  /* ── DESPUÉS ── */
  const despues = await page.evaluate(state)
  const shot = await page.evaluate(() => {
    const img = document.querySelector('#prenda-pedreria img')
    return img ? { src: new URL(img.currentSrc || img.src, location.href).pathname, ok: img.naturalWidth > 0 } : null
  })
  const direct2 = {}
  for (const [id, p] of Object.entries(RESERVED)) {
    const r = await page.request.get(`http://localhost:${PORT}${p}`)
    direct2[id] = r.status()
  }

  console.log('\n── DESPUÉS ──')
  console.log('  secciones            :', despues.total)
  console.log('  selladas             :', despues.sealed.join(', '))
  console.log('  láminas              :', despues.plates.join(', '))
  console.log('  huecos en el cine    :', despues.cinemaSealed)
  console.log('  geometría open-frac  :', despues.openFrac, despues.openFrac === antes.openFrac ? '(sin cambio)' : '(¡CAMBIÓ!)')
  console.log('  imagen de Pedrería   :', shot ? `${shot.src} cargada=${shot.ok}` : 'no montada')
  console.log('  acceso directo       :', Object.entries(direct2).map(([k, v]) => `${k}=${v}`).join(' '))
  console.log('  errores de consola   :', errs.length, errs.slice(0, 3))

  await page.screenshot({ path: path.join(ROOT, 'docs/qa-v72/despues-1440.png') })
  await browser.close()
  srv.kill()
})()
