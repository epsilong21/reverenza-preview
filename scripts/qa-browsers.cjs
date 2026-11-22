/**
 * REVERENZA V3 — QA cross-browser (Chromium, Firefox, WebKit)
 * Viewports representativos para cada motor.
 */
'use strict'

const { chromium, firefox, webkit } = require('playwright')

const BASE = 'http://localhost:4103'

async function runBasicCheck(browser, name) {
  const errors = []
  const viewports = [
    { w: 390, h: 844, label: 'mobile' },
    { w: 1440, h: 900, label: 'desktop' },
  ]

  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } })
    const page = await ctx.newPage()
    const consoleErrors = []

    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', err => consoleErrors.push(err.message))

    try {
      await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await page.waitForTimeout(2500)

      // Overflow horizontal
      const overflow = await page.evaluate(() =>
        document.body.scrollWidth > document.documentElement.clientWidth
      )
      if (overflow) errors.push(`${vp.label}: OVERFLOW HORIZONTAL`)

      // Opening stage activo
      const stageActive = await page.evaluate(() =>
        !!document.querySelector('[data-act]')?.dataset.active
      )
      if (!stageActive) errors.push(`${vp.label}: Opening.stage no activo`)

      // h1 visible
      const h1Ok = await page.evaluate(() => {
        const h1 = document.querySelector('h1')
        if (!h1) return false
        const r = h1.getBoundingClientRect()
        return r.width > 0 && r.height > 0
      })
      if (!h1Ok) errors.push(`${vp.label}: h1 no visible`)

      // Botón next clickeable
      const nextClicked = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'))
        const next = btns.find(b => b.textContent.trim() === '›')
        if (!next) return false
        const r = next.getBoundingClientRect()
        return r.width > 0 && r.height > 0
      })
      if (!nextClicked) errors.push(`${vp.label}: botón next no visible`)

      // Navegar acto 0→1
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'))
        const next = btns.find(b => b.textContent.trim() === '›')
        if (next) next.click()
      })
      await page.waitForTimeout(1000)
      const act1 = await page.evaluate(() => document.querySelector('[data-act]')?.dataset.act)
      if (act1 !== '1') errors.push(`${vp.label}: Opening no avanzó a acto 1 (actual="${act1}")`)

      // Scroll a colección
      await page.evaluate(() => {
        const el = document.getElementById('coleccion')
        if (el) el.scrollIntoView({ behavior: 'instant' })
      })
      await page.waitForTimeout(500)

      // Texto "Nueve prendas"
      const nineOk = await page.evaluate(() =>
        document.body.textContent.toLowerCase().includes('nueve prendas')
      )
      if (!nineOk) errors.push(`${vp.label}: "Nueve prendas" no encontrado`)

      // Consola
      const filteredErrors = consoleErrors.filter(e =>
        !e.includes('asynchronous response') &&
        !e.includes('chrome-extension') &&
        !e.includes('extension')
      )
      if (filteredErrors.length > 0) {
        errors.push(`${vp.label}: console errors: ${filteredErrors.slice(0, 2).join(' | ')}`)
      }
    } catch (e) {
      errors.push(`${vp.label}: EXCEPCIÓN: ${e.message.split('\n')[0]}`)
    } finally {
      await ctx.close()
    }
  }

  return { browser: name, passed: errors.length === 0, errors }
}

;(async () => {
  console.log('REVERENZA V3 — QA Cross-Browser\n')
  const results = []

  const engines = [
    { name: 'Chromium', factory: chromium },
    { name: 'Firefox', factory: firefox },
    { name: 'WebKit', factory: webkit },
  ]

  for (const { name, factory } of engines) {
    process.stdout.write(`  ${name.padEnd(12)} `)
    let browser
    try {
      browser = await factory.launch({ headless: true })
      const result = await runBasicCheck(browser, name)
      results.push(result)
      if (result.passed) {
        console.log('✅ PASS')
      } else {
        console.log('❌ FAIL')
        result.errors.forEach(e => console.log(`      - ${e}`))
      }
    } catch (e) {
      results.push({ browser: name, passed: false, errors: [e.message.split('\n')[0]] })
      console.log(`❌ ERROR: ${e.message.split('\n')[0]}`)
    } finally {
      if (browser) await browser.close()
    }
  }

  const passed = results.filter(r => r.passed).length
  const failed = results.filter(r => !r.passed).length
  console.log(`\n────────────────────────────────`)
  console.log(`RESULTADO: ${passed} PASS / ${failed} FAIL de ${results.length} motores`)
  console.log('Nota: WebKit automatizado ≠ Safari real en iPhone.')
  if (failed > 0) process.exit(1)
})()
