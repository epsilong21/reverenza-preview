# Revisión final de jerarquía, QA y publicación (17-nov-2026)

Rama `feature/reverenza-garment-motion`, partiendo de `b50d6bb` (público `a62e3b1`). Sin rediseño, sin animaciones nuevas, sin temporizadores. Modo `presentation` (ocho prendas reveladas).

## Defectos reales encontrados y corregidos
1. **Cambio de hash dentro de la página** (editar la URL, Atrás/Adelante entre anclas): el navegador aterrizaba en el progreso 0 de la lámina (marco vacío; 648 px Crucifixion, 468 px Head of Christ y Blake a 1440×900). `FlowAnchor` escucha ahora `hashchange` y lleva la lámina a su punto «asentado» (misma lógica que el clic y la carga con ancla). Comprobado: desfase 0.
2. **CLS en las láminas (móvil)**: al girar frente → espalda, el bloque «Estampado» y la leyenda numerada cambiaban de altura (114→130 px, 50→68 px) y empujaban la lámina ~17 px. CLS 0,199 → 0,056–0,068 (390 px, CPU ×4, scroll rápido); 1440: 0,028. Frente y espalda comparten ahora la misma celda (la inactiva `visibility:hidden` + `aria-hidden`), así la altura es la mayor de las dos.
3. **`reverenza/assets/manifest.json` público** citaba el nombre del PDF técnico. Ningún runtime lo usa: se movió a `scripts/reverenza/assets-manifest.json` (los scripts de generación y `docs/assets-reverenza.md` se actualizaron).
4. **Precio unitario de Blake Ancient** (`internal.unitPriceCOP`) viajaba en el bundle JS y en el HTML públicos aunque no se mostrara. Se retiró de `src/data/garments.ts` (el dato sigue en la ficha y en `docs/reverenza-fichas.md`).
5. `scripts/test-presentation.mjs` comprueba ahora que el export no contiene `manifest.json`, referencias al PDF, rutas locales, `assets-src`, el precio ni «IVA».

## Falsos positivos (no eran defectos)
- «Volver a la colección» desde Crucifixion/Head of Christ: la sección queda 648/468 px por encima del viewport **porque ese es el punto asentado** (0,3 / 0,26 del recorrido de la lámina). La prenda queda visible y encuadrada en 320, 390, 768, 844×390 y 1440, con clic, Atrás del navegador y URL directa, y con movimiento reducido.
- Dos `<h1>` «REVERENZA» en el DOM: son la escena animada y su alternativa estática; nunca coexisten expuestos (normal: escena; movimiento reducido / sin JS / pantalla baja: alternativa).

## Observaciones no corregidas (a propósito)
- Kicker de las láminas (≈70 px) queda justo bajo el degradado de la barra fija en el punto asentado; legible. Es composición, no se toca.
- Pulsar Enter en la barra de direcciones con **exactamente** el mismo hash no emite evento: el navegador aterriza en el progreso 0.
- `plannedUnits` (producción planificada, no stock) y `teaser` siguen en el payload (no se muestran). No son precios.
- Hidratación en móvil con CPU ×4: tarea larga de ~1 s al inicio. Sin arreglo pequeño y seguro; no se tocó.
- Datos de las 8 prendas contrastados con el PDF (nombres, corte, tela, estampados, detalles); discrepancias de la ficha documentadas en `docs/reverenza-fichas.md` y visibles en la página (aplique de Saint Peter).

## Límites de la verificación
Solo Chrome 157 (Playwright-core, headless) en Windows. Safari, Firefox, lector de pantalla y dispositivos reales **no** probados; táctil simulado. Lighthouse no ejecutado (LCP/CLS/INP/long tasks medidos con PerformanceObserver).
