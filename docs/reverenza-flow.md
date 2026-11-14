# REVERENZA Flow (`/motion-lab/reverenza-flow`) — V1.3, experimento sin aprobar

Rama `experiment/reverenza-motion-lab`. Checkpoint de partida: V1.2 = `dd60b38` (V1.1 = `866bdb1`). No sustituye a `/`, no toca `main`, sin push ni despliegue.
Objetivo: demostrar que la apertura pictórica V1.2 puede ser la entrada de la landing completa, con el catálogo real de ocho prendas detrás.

## Recorrido
| Acto | Qué es | Altura (1440×900 / 390×844 / 320×640) |
|---|---|---|
| I · Universo REVERENZA | `EditionsStudy` V1.2, **timeline sin cambios** (900 svh): cielo, Blake Ancient, acercamiento al orbe, transformación, segundo cielo, Crucifixion, cuatro tablas | 9,00 / 9,00 / 9,00 svh |
| II · Umbral | `Threshold`: el mismo cielo B que cierra la escena, oscurecido hasta el color de empalme (`--seam #140c08`) y disuelto en el hueso del catálogo, con los numerales I–VIII | 0,66 svh |
| III · Las ocho prendas | **Componentes reales de la landing V2.5**: `Collection` → `GarmentRoom` ×8 (láminas y salas V1) → `Agenda` → `Footer` | 16,6 / 17,3 / 18,7 svh |
| Total | | **26,2 / 27,0 / 28,4 svh** (23 608 / 22 766 / 18 162 px) |
| Movimiento reducido / sin JS | La apertura son 3 láminas estáticas (3 svh) | 13,8 / 14,6 / 16,1 svh |

Estimación de tiempo (no medida con usuarios): con rueda a ritmo cómodo, la apertura completa ronda 30–60 s y el resto de la página 1,5–3 min. Con el salto, el catálogo está a un gesto.

## Cómo se conecta la apertura con el catálogo
1. **Última escena → catálogo.** Las tablas y «Cuatro tablas. *Ocho prendas.*» llevan ahora un enlace «Descubrir la colección ↓» (`#coleccion`) que solo existe (visible y enfocable) cuando la escena ya se ve (`data-late`, p > .88).
2. **Borde inferior de la escena** (`[data-embedded]`): el velo `.shade` termina en `--seam`, el mismo color con que empieza el umbral → sin corte.
3. **Umbral**: pintura (`sky-b.webp`, ya en caché) que aparece desde `--seam`, numerales I–VIII que entran de a uno (IntersectionObserver + CSS) y fondo que pasa de `--seam` a `--bone`: el catálogo (`Collection`, fondo hueso) empieza exactamente en ese color.
4. **Longitud (sin tocar los 900 svh):** salto fijo vertical «Ir a la colección» en el borde derecho, solo mientras la apertura tiene cámara y hasta p ≈ .86; enlace «Colección» de la Nav (ya existente) y la marca → `#top`. El salto no existe en la versión estática.

## Reutilización
- **Sin copiar:** `Collection`, `GarmentRoom` (→ `Plate`, `RevealedRoom`, `SealedRoom`), `Agenda`, `Footer`, `DevTools`, `useReveal`/`clock`, `garments.ts`, `Nav`.
- **Cambios en componentes compartidos (todos con valores por defecto idénticos):**
  - `Nav`: prop opcional `links` (por defecto, los 4 enlaces de la landing). La ruta del flujo omite «Complementos».
  - `EditionsStudy`: props opcionales `embedded`, `cta`, `sealed`; `CREDIT` pasa a `editions/credits.ts`. La ruta `/motion-lab/editions-study` se comprobó idéntica (cabecera, «← Motion Lab», sin CTA).
- **Nuevo:** `src/components/motion-lab/flow/{ReverenzaFlow,Threshold,FlowCredits}` y `src/app/motion-lab/reverenza-flow/page.tsx`.
- **Ajustes CSS solo bajo `[data-embedded]`:** velo superior para la Nav (usa `mix-blend-mode: difference` y no se leía sobre el cielo claro), título móvil 24 px más abajo, velos y crédito anclado en la alternativa estática.

## Desbloqueos y datos (preservados)
- Mismos datos (`garments.ts`), mismo orden, mismas imágenes y nombres, mismos contadores y reloj compartido, mismas interacciones (frente/espalda, índice, agenda, desbloqueo en vivo). No se tocó `reveal.ts`, `clock.ts` ni `useReveal.ts`.
- **Apertura condicionada al estado real:** Blake y Crucifixion se leen con `useReveal` (misma fuente que sus láminas). Si una no está revelada, la apertura **no dibuja su imagen** ni su nombre: queda el cable con la argolla y el texto neutro (`teaser`: «Prenda 01»/«Prenda 02»).
- **Límite:** es ocultación en la interfaz, no protección del archivo (`docs/limitaciones-desbloqueo.md`). El HTML exportado conserva `<Image priority>` de ambas prendas y el navegador puede precargarlas antes de hidratar; las salas selladas del Acto III sí no piden sus imágenes de frente/espalda (verificado).

## Créditos y licencias
Sin cambios de obligación: las fotografías de Tiepolo (CC BY-SA 4.0) y la lámina de Blake siguen creditadas en el pie de la escena y, ahora, también en `FlowCredits` (antes del `Footer`), con enlace a `/motion-lab/editions-study/creditos`. La condición de demo no elimina los derechos pendientes; ver `docs/editions-study.md` y `docs/recursos-y-permisos.md`.

## Qué no incluye (decisiones, reversibles)
- **`Installation` (tablas V2.4)** no se monta: las cuatro tablas ya cierran la apertura y la sección añade ~3 svh. Añadirla = una línea en `page.tsx` + el enlace «Complementos» en `LINKS`.
- No se hizo nueva escenografía ni sala/galería/arcada.

## Validación (12-nov-2026, export estático `out/` servido en :4100, Chrome del sistema + Playwright)
- typecheck, lint y build limpios.
- Barrido de scroll ida y vuelta (≈ 90 posiciones) en 1440, 390 y 320: `overflowX = 0`, un único h1 visible, título de la apertura dentro del viewport, consola sin errores/avisos ni peticiones fallidas.
- Salto: visible al inicio, oculto en p≈1 y en el catálogo, reaparece al volver; clic → `#coleccion` (top 0); marca → inicio; CTA final → `#coleccion`; Nav → Prendas/Próximas; primer Tab = «Saltar al contenido», el salto es alcanzable y ningún foco cae en elementos ocultos.
- Reversibilidad (animaciones ambientales congeladas, con el catálogo entre medias): diferencia media ≤ 0,26/255 (1440) en p < .9. Ver *Problemas pendientes* para p = .95.
- Productos: índice con 8 prendas en orden; índice → sala; botón frente/espalda (`aria-pressed`); reloj simulado 11-nov: Head of Christ en cuenta atrás intensa y contador sellado que avanza en vivo, texto «Dos están a la vista»; 12-nov 18:59:50Z: desbloqueo en vivo countdown → revealed sin recargar y sin errores; reloj 20-oct (todo sellado): la apertura no dibuja prendas y las salas no piden imágenes.
- Movimiento reducido (1440/390/320): alternativa estática de 3 láminas, sin overflow ni errores. Ráfaga de rueda ida/vuelta sin errores y `--sv` vuelve a 0.
- Regresión: `/` mantiene su Nav de 4 enlaces, hero e instalación; `/motion-lab/editions-study` sin cambios.
- Capturas (carpeta ignorada por Git): `docs/capturas/flow/v13-*` (transición y primer tramo de catálogo en 1440, 390 y 320; aperturas `p000`/`p050`), `fb2-*` (alternativa estática), `r-*` (movimiento reducido), `p-*` (productos, agenda, sellada, desbloqueo en vivo).

## Problemas pendientes (no resueltos)
1. **Texto «Ninguna están a la vista»** (landing V2.5, `Collection.tsx`): el verbo solo distingue `count === 1`. No se tocó (restricción: no modificar V2.5); el mismo defecto existe en `/`.
2. **Timeline original, p ≈ .95:** las tablas 3 y 4 solapan su entrada (hasta p ≈ .999) con el tween de asentamiento (.945–1), cuyo valor inicial depende del camino de scroll. Tras volver desde el catálogo hay una discrepancia transitoria de ≈ 25 px en esas dos tablas (dif. media 2,7–3,1/255) que se corrige en el siguiente paso. Arreglo posible y pequeño (que el asentamiento sea `fromTo` o que la entrada termine en .945), no aplicado por «no reescribir el timeline».
3. **Velo superior de la Nav sobre la pintura:** mejora la legibilidad pero oscurece ~100 px del cielo desde p=0; revisar si se prefiere otra solución (Nav con tono propio en la apertura).
4. **CTA, salto y créditos** usan copy provisional; «Descubrir la colección» y «Ir a la colección» no son texto aprobado.
5. **Sin verificar:** fps/jank y táctil en dispositivo real, Safari/Firefox, lector de pantalla, Lighthouse/INP/LCP (no ejecutados), contraste con herramienta. El salto usa `:has()` (si el navegador no lo soporta, simplemente no aparece).
6. Duración del Acto I (900 svh) sin cambios; la decisión de reducirla queda para el propietario.
7. Pendientes heredados: fotografía final, licencia de los cielos, permisos de estampas, fechas oficiales.
