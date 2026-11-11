// node scripts/test-reveal.mts  (Node ≥ 22.6 con type stripping)
import assert from 'node:assert/strict'
import { resolveReveal, splitRemaining, INTENSE_WINDOW_MS } from '../src/lib/reveal.ts'

const now = Date.parse('2026-11-10T12:00:00Z')
assert.equal(resolveReveal(null, now).state, 'soon')
assert.equal(resolveReveal(now - 1, now).state, 'revealed')
assert.equal(resolveReveal(now, now).state, 'revealed')
const far = resolveReveal(now + INTENSE_WINDOW_MS + 1000, now)
assert.deepEqual([far.state, far.intense], ['countdown', false])
const near = resolveReveal(now + INTENSE_WINDOW_MS, now)
assert.deepEqual([near.state, near.intense], ['countdown', true])
assert.deepEqual(splitRemaining(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), { days: 2, hours: 3, minutes: 4, seconds: 5 })
// Reproducibilidad: mismo instante + misma fecha → mismo estado (no hay estado oculto que se reinicie).
assert.deepEqual(resolveReveal(now + 5000, now), resolveReveal(now + 5000, now))
console.log('reveal OK')
