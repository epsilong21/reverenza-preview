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
| 6 | Navegación/scroll inicial desordenado | ✅ Hecho | `eb2ef58`..`2932d3f` |

## Notas
- **Corrección 2**: campo `aplique` en tipo Garment + renderización condicional en GarmentSheet. Pendiente: mockup de la marca.
- **Corrección 4**: prenda 09 con `imagesPending: true`; GarmentRoom renderiza GarmentPending. Pendiente: mockup, ficha e imágenes de la marca.
- **Corrección 6**: nuevo componente `Opening` con navegación por clic/teclado (3 actos, prev/next, dots, ArrowLeft/Right). EditionsStudy se conserva para `/motion-lab`. Ajustes: offsets de salida -140svh, degradado en captions, lint fix. Verificado: 3 actos, transiciones ida/vuelta, teclado, consola limpia, sin overflow, typecheck + eslint + build presentation + build scheduled.

## Estado final

Las 6 correcciones están completadas. Pendiente: QA responsive mobile (la ventana no pudo redimensionarse por estar maximizada; pendiente para Playwright o próxima sesión), prueba con movimiento reducido, prueba en Safari/Firefox.
