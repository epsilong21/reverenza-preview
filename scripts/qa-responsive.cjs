/**
 * REVERENZA V3 — QA responsive con Playwright (CJS)
 */
'use strict'

const { chromium } = require('playwright')

const BASE = 'http://localhost:4103'

const VIEWPORTS = [
  { name: '320x568', w: 320, h: 568 },
  { name: '375x812', w: 375, h: 812 },
  { name: '390x844', w: 390, h: 844 },
  { name: '430x932', w: 430, h: 932 },
  { name: '768x1024', w: 768, h: 1024 },
  { name: '844x390-landscape', w: 844, h: 390 },
  { name: '1024x768', w: 1024, h: 768 },
  { name: '1440x900', w: 1440, h: 900 },
  { name: '1920x1080', w: 1920, h: 1080 },
  { name: '2560x1440', w: 2560, h: 1440 },
]

const results = []

async function checkViewport(browser, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } })
  const page = await ctx.newPage()
  const errors = []
  const consoleErrors = []

  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', err => consoleErrors.push(err.message))

  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(2500)

  // 1. Overflow horizontal al inicio
  const hasHorizOverflow = await page.evaluate(() =>
    document.body.scrollWidth > document.documentElement.clientWidth
  )
  if (hasHorizOverflow) errors.push('OVERFLOW HORIZONTAL (top)')

  // 2. Opening stage activo
  const stageActive = await page.evaluate(() =>
    !!document.querySelector('[data-act]')?.dataset.active
  )
  if (!stageActive) errors.push('Opening.stage no activo')

  // 3. REVERENZA h1 visible
  const h1Ok = await page.evaluate(() => {
    const h1 = document.querySelector('h1')
    if (!h1) return false
    const r = h1.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })
  if (!h1Ok) errors.push('h1 REVERENZA no visible')

  // 4. Logo MNFSTO presente (el span con el texto puede estar anidado en el nav)
  const logoOk = await page.evaluate(() => {
    const header = document.querySelector('header, nav, [class*="nav"]')
    if (!header) return false
    return header.textContent.includes('MNFSTO')
  })
  if (!logoOk) errors.push('Logo MNFSTO/nav no encontrado')

  // 5. Botones prev/next
  const navOk = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const prevBtn = btns.find(b => b.textContent.trim() === '‹')
    const nextBtn = btns.find(b => b.textContent.trim() === '›')
    if (!prevBtn || !nextBtn) return { ok: false, reason: 'not found' }
    const pR = prevBtn.getBoundingClientRect()
    const nR = nextBtn.getBoundingClientRect()
    if (!pR.width || !pR.height) return { ok: false, reason: 'prev invisible' }
    if (!nR.width || !nR.height) return { ok: false, reason: 'next invisible' }
    return { ok: true }
  })
  if (!navOk.ok) errors.push(`Botones nav: ${navOk.reason}`)

  // 6. Navegación acto 0→1
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const next = btns.find(b => b.textContent.trim() === '›')
    if (next) next.click()
  })
  await page.waitForTimeout(1200)
  const act1 = await page.evaluate(() => document.querySelector('[data-act]')?.dataset.act)
  if (act1 !== '1') errors.push(`Opening no avanzó a acto 1 (actual: "${act1}")`)

  // 7. Navegación acto 1→2
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const next = btns.find(b => b.textContent.trim() === '›')
    if (next) next.click()
  })
  await page.waitForTimeout(1200)
  const act2 = await page.evaluate(() => document.querySelector('[data-act]')?.dataset.act)
  if (act2 !== '2') errors.push(`Opening no avanzó a acto 2 (actual: "${act2}")`)

  // 8. Scroll a colección
  await page.evaluate(() => {
    const el = document.getElementById('coleccion')
    if (el) el.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo(0, 2000)
  })
  await page.waitForTimeout(500)

  // 9. "Nueve prendas" presente
  const nineOk = await page.evaluate(() =>
    document.body.textContent.toLowerCase().includes('nueve prendas')
  )
  if (!nineOk) errors.push('"Nueve prendas" no encontrado')

  // 10. No "ocho prendas" en texto visible
  const eightBad = await page.evaluate(() =>
    document.body.textContent.toLowerCase().includes('ocho prendas')
  )
  if (eightBad) errors.push('Texto obsoleto "ocho prendas" presente')

  // 11. Tanktop presente en página
  const tankOk = await page.evaluate(() =>
    document.body.textContent.toLowerCase().includes('tanktop negro') ||
    document.body.textContent.includes('TANKTOP NEGRO')
  )
  if (!tankOk) errors.push('Tanktop Negro no encontrado')

  // 12. Overflow al pie
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(400)
  const overflowBottom = await page.evaluate(() =>
    document.body.scrollWidth > document.documentElement.clientWidth
  )
  if (overflowBottom) errors.push('OVERFLOW HORIZONTAL (bottom)')

  // 13. Consola
  const filteredErrors = consoleErrors.filter(e =>
    !e.includes('asynchronous response') && !e.includes('extension') && !e.includes('chrome-extension')
  )
  if (filteredErrors.length > 0) {
    errors.push(`Console errors: ${filteredErrors.slice(0, 2).join(' | ')}`)
  }

  await ctx.close()
  return { viewport: vp.name, passed: errors.length === 0, errors }
}

async function checkReducedMotion(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  const page = await ctx.newPage()
  const errors = []

  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(2000)

  const stageActive = await page.evaluate(() =>
    !!document.querySelector('[data-act]')?.dataset.active
  )
  if (!stageActive) errors.push('Stage no activo con reduced-motion')

  // Navegación sin animación
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const next = btns.find(b => b.textContent.trim() === '›')
    if (next) next.click()
  })
  await page.waitForTimeout(500)
  const act = await page.evaluate(() => document.querySelector('[data-act]')?.dataset.act)
  if (act !== '1') errors.push(`Navegación falló con reduced-motion (data-act="${act}")`)

  // Todo el contenido accesible sin depender de animación
  await page.evaluate(() => {
    const el = document.getElementById('coleccion')
    if (el) el.scrollIntoView({ behavior: 'instant' })
  })
  await page.waitForTimeout(500)

  const nineOk = await page.evaluate(() =>
    document.body.textContent.toLowerCase().includes('nueve prendas')
  )
  if (!nineOk) errors.push('"Nueve prendas" no encontrado con reduced-motion')

  await ctx.close()
  return { viewport: 'reduced-motion (390x844)', passed: errors.length === 0, errors }
}

;(async () => {
  console.log('REVERENZA V3 — QA Responsive (Chromium)\n')
  let browser
  try {
    browser = await chromium.launch({ headless: true })
  } catch (e) {
    console.error('No se pudo lanzar Chromium:', e.message)
    process.exit(1)
  }

  for (const vp of VIEWPORTS) {
    process.stdout.write(`  ${vp.name.padEnd(22)} `)
    try {
      const r = await checkViewport(browser, vp)
      results.push(r)
      if (r.passed) {
        console.log('✅ PASS')
      } else {
        console.log(`❌ FAIL`)
        r.errors.forEach(e => console.log(`      - ${e}`))
      }
    } catch (e) {
      results.push({ viewport: vp.name, passed: false, errors: [e.message] })
      console.log(`❌ ERROR: ${e.message}`)
    }
  }

  process.stdout.write('  reduced-motion (390x844)  ')
  try {
    const rm = await checkReducedMotion(browser)
    results.push(rm)
    if (rm.passed) {
      console.log('✅ PASS')
    } else {
      console.log('❌ FAIL')
      rm.errors.forEach(e => console.log(`      - ${e}`))
    }
  } catch (e) {
    results.push({ viewport: 'reduced-motion', passed: false, errors: [e.message] })
    console.log(`❌ ERROR: ${e.message}`)
  }

  await browser.close()

  const passed = results.filter(r => r.passed).length
  const failed = results.filter(r => !r.passed).length
  console.log(`\n────────────────────────────────`)
  console.log(`RESULTADO: ${passed} PASS / ${failed} FAIL de ${results.length} tests`)

  if (failed > 0) process.exit(1)
})()
