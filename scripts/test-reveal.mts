// node scripts/test-reveal.mts  (Node ≥ 22.6 con type stripping)
import assert from 'node:assert/strict'
import { resolveReveal, resolveRevealInMode, splitRemaining, INTENSE_WINDOW_MS } from '../src/lib/reveal.ts'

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

// Modos: `scheduled` es EXACTAMENTE la lógica original; `presentation` revela todo sin tocar fechas ni reloj.
const cases: (number | null)[] = [null, now - 1, now, now + 5000, now + INTENSE_WINDOW_MS, now + INTENSE_WINDOW_MS + 1000, now + 30 * 86400000]
for (const at of cases) {
  assert.deepEqual(resolveRevealInMode(at, now, 'scheduled'), resolveReveal(at, now), 'scheduled debe conservar el comportamiento original')
  assert.deepEqual(resolveRevealInMode(at, now, 'presentation'), { state: 'revealed', remainingMs: 0, intense: false }, 'presentation: todo revelado, sin cuenta')
}
// presentation no depende del reloj: la misma fecha futura es "revealed" ahora y dentro de un año.
assert.equal(resolveRevealInMode(now + 5000, now + 365 * 86400000, 'presentation').state, 'revealed')
// y scheduled sigue sin revelar lo que aún no llegó (no se "simula una fecha futura" para desbloquear).
assert.equal(resolveRevealInMode(now + 5000, now, 'scheduled').state, 'countdown')
console.log('reveal OK')
