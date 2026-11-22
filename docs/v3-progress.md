# REVERENZA V3 — Progreso

Rama: `feature/reverenza-v3` (desde `1e26de3` en `feature/reverenza-garment-motion`).

## Correcciones de los representantes

| # | Corrección | Estado | Commit |
|---|---|---|---|
| 1 | Patinetas: quitar fondo negro | ✅ Hecho | `ccc0299` |
| 2 | Aplique de cuero: preparar integración | ✅ Slot listo | `8bcbbfd` |
| 3 | Diagramación info técnica (estilo Saint Peter) | ✅ Hecho | `c4da2fc` |
| 4 | Tanktop negro femenino | ✅ Placeholder | `b86c2fa` |
| 5 | Logo ART DEPT: mover abajo | ✅ Hecho | `ccc0299` |
| 6 | Navegación/scroll inicial desordenado | 🔧 En curso | — |

## Notas
- **Corrección 2**: campo `aplique` en tipo Garment + renderización condicional en GarmentSheet. Pendiente: mockup de la marca.
- **Corrección 4**: prenda 09 con `imagesPending: true`; GarmentRoom renderiza GarmentPending. Pendiente: mockup, ficha e imágenes de la marca.
- **Corrección 6**: la apertura (EditionsStudy, 900svh scroll-scrub) desorienta con trackpad. Reemplazar con navegación por clic.

## Próximo paso

Corrección 6: reemplazar la apertura scroll-scrub por una escena con navegación por clic (prev/next, teclado, un protagonista por acto).
