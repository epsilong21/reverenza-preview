'use client'
import { garments } from '@/data/garments'
import { setDevOverride, useClock } from '@/lib/clock'
import { useState } from 'react'

type Mode = 'real' | 'soon' | 'far' | 'near' | 'soon10' | 'revealed'

const HOUR = 3600 * 1000

/**
 * SOLO DESARROLLO. Se importa únicamente bajo `process.env.NODE_ENV === 'development'`
 * (ver page.tsx), por lo que NO existe en el build de producción/export.
 * Fuerza estados por producto para probar locked / countdown / revealed sin esperar días.
 */
export function DevPanel() {
  const { overrides, now } = useClock()
  const [open, setOpen] = useState(false)

  const apply = (id: string, mode: Mode) => {
    const n = now
    if (mode === 'real') setDevOverride(id, undefined)
    else if (mode === 'soon') setDevOverride(id, null)
    else if (mode === 'far') setDevOverride(id, n + 5 * 24 * HOUR + 3 * HOUR)
    else if (mode === 'near') setDevOverride(id, n + 8 * HOUR + 24 * 60000 + 15000)
    else if (mode === 'soon10') setDevOverride(id, n + 8000)
    else setDevOverride(id, n - 1000)
  }

  return (
    <aside
      style={{
        position: 'fixed', right: 8, bottom: 8, zIndex: 999, font: '11px/1.3 ui-monospace, monospace',
        background: '#111', color: '#eee', padding: 8, maxWidth: 'min(92vw, 340px)', maxHeight: '70svh', overflow: 'auto', border: '1px solid #555',
      }}
      aria-label="Panel de desarrollo"
    >
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ all: 'unset', cursor: 'pointer', minHeight: 24 }}>
        DEV · estados {open ? '▾' : '▸'}
      </button>
      {open && (
        <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
          {garments.map((p) => (
            <label key={p.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              {p.id}
              <select
                defaultValue="real"
                onChange={(e) => apply(p.id, e.target.value as Mode)}
                style={{ background: '#222', color: '#eee', font: 'inherit' }}
              >
                <option value="real">real ({p.id in overrides ? 'override' : 'config'})</option>
                <option value="soon">próximamente (sin fecha)</option>
                <option value="far">cuenta · 5 d</option>
                <option value="near">cuenta · &lt;48 h (8 h)</option>
                <option value="soon10">cuenta · 8 s → revelado</option>
                <option value="revealed">revelado</option>
              </select>
            </label>
          ))}
          <span style={{ opacity: 0.6 }}>{new Date(now).toISOString()}</span>
        </div>
      )}
    </aside>
  )
}
