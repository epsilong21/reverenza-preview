# Plan de implementación

- **F0** Contexto, documentación, git local. ✔
- **F1** Dirección artística aprobada (versión tablas). ✔ → **reorientada a REVERENZA** (corrección de concepto). ✔
- **F2** Base: Next.js estático, reloj/estados/contador reutilizables, navegación. ✔ (conservada de la v1)
- **F3** Experiencia REVERENZA (primera versión): hero + cinta, colección, 8 salas con arquitectura compartida (2 reveladas / 6 selladas), agenda, complementos, cierre, desbloqueo en vivo. ✔
- **F3b — Dirección V2 "Láminas" (prototipo acotado, 11-nov-2026):** hero rediseñado, lámina de referencia (Blake Ancient, I) y lámina sellada con desbloqueo en vivo (Head of Christ, III). ✔ Pendiente de evaluación del propietario. Si se aprueba → extender a las 8 prendas y al resto de secciones.
- **F4** Pulido (pendiente): ritmo, tipografía definitiva, fotografía/renders finales, AVIF/móvil, microinteracciones.
- **F5** QA:
  - ✔ typecheck, lint, test de `reveal`, build estático.
  - ✔ 32 comprobaciones Playwright (Edge) sobre el export: estados con reloj simulado (T0, <48 h, días, sin fecha, todo pasado), revelación en vivo, recarga, teclado, movimiento reducido, sin overflow en 320/360/390/430/768/1440/1920/844×390, consola limpia. Scripts en el scratchpad de la sesión (no versionados).
  - ☐ Lighthouse / DevTools (LCP, CLS, INP), lector de pantalla, Safari/Firefox, dispositivos reales.

## Decisiones técnicas del paso a REVERENZA
- Se conservó casi toda la base (config, reloj, estados, contadores, panel dev, convenciones). `Room`/`Upcoming`/`DropIntro`/`products.ts` se sustituyeron (copias en `archive/v1-tablas-skate/`).
- `useReveal` se generalizó a `{id, revealAt}` → sirve para cualquier colección futura.
- Pruebas de tiempo sin panel: reloj simulado de Playwright sobre el export de producción.

Una fase no está terminada solo porque compile: el propietario recorre la experiencia y la aprueba.
