# Motion pass V1 — animaciones de las ocho prendas (rama `feature/reverenza-garment-motion`)

Sin commit, sin push, sin despliegue (a la espera de la aprobación visual del propietario). Solo modo `presentation`; `scheduled` no cambia.

## Lenguaje común
Tokens en `src/app/globals.css` (`--mo-*`): aparición 720 ms, cambio de vista 380 ms, hover 300 ms, subida 24 px, escala inicial 0,97, escalón 100 ms (tope 6), desplazamiento del cambio 14 px, zoom máximo 1,025, parallax ±8 px. Solo `transform` y `opacity`.

- **Aparición** — `data-enter` (sube + fundido), `data-enter="scale"` (además escala 0,97→1), `data-enter="fade"` (solo opacidad); `style={{'--i': n}}` escalona. `<MotionEnter/>` (un único IntersectionObserver + MutationObserver) marca `data-in` la **primera** vez que entra en pantalla y deja de observar: no se repite al subir y bajar. Lo que queda por encima del viewport (ancla, salto) se marca sin animar. `data-motion` en `<html>` activa el estado oculto: sin JS o con `prefers-reduced-motion` todo se ve de inmediato.
- **Luz de estudio** — `data-light`: un barrido de luz (superposición al 13 %, no filtra ni recolorea) sobre el contenedor del mockup y las miniaturas de la ficha.
- **Frente/espalda** (`GarmentSheet`) — las dos vistas se apilan; la saliente se desplaza ≤14 px hacia su lado y se funde (160 ms), la entrante llega desde el suyo (380 ms, con 80 ms de espera). Sin giro 3D, sin deformar (`object-fit: contain`). La espalda se monta al acercar puntero/foco/dedo o al pulsar, y el cambio espera (máx. 1,5 s) a que cargue. El último clic gana. La vista inactiva queda `aria-hidden` + `visibility:hidden`.
- **Catálogo** (`Collection`, solo presentación) — entrada escalonada (ya existente + línea roja que se dibuja `scaleX 0→1` y nombre que sube 8 px); hover/foco de teclado: tarjeta −5 px y zoom 1,025 en un contenedor propio (`.zoom`, porque GSAP anima la `img`); táctil: respuesta a `:active` (−3 px, 1,02), nada depende del hover.
- **Detalles** — kicker, título, datos (corte, tela, estampado), chips de confección, nota y galería de la ficha entran escalonados; miniaturas con `scale` + luz.
- **Parallax** — decisión: **sí, solo escritorio** (`min-width: 900px`, `hover: hover`, `pointer: fine`, sin movimiento reducido), ±8 px en el mockup de las fichas sencillas, con `animation-timeline: view()` (CSS, sin JS; solo corre mientras el elemento está en pantalla; navegadores sin soporte: sin parallax). No aplicado en móvil ni en las tres láminas.
- **Integración de las tres experiencias** — no se tocó Blake Ancient, Crucifixion ni Head of Christ (ni sus experiencias). Comparten el lenguaje común en el `RoomNav` y en las entradas «Entrar en la experiencia…» (`data-enter`).

## Archivos
Nuevos: `src/components/MotionEnter.tsx`, `docs/motion-pass-v1.md`. Modificados: `src/app/globals.css`, `GarmentSheet.tsx/.module.css`, `Collection.tsx/.module.css`, `RoomNav.tsx`, `ReverenzaLanding.tsx`, `motion-lab/flow/ExperienceEntry.tsx`.

## Vista previa local
`REVERENZA_MODE=presentation npm run build && npm run preview` → http://localhost:4100/ (si el puerto está ocupado por otro proceso, usar `node scripts/serve-out.mjs out <puerto>`).

## Pendiente / sin verificar
Lighthouse/LCP/CLS/INP no ejecutados; lector de pantalla, Safari/Firefox (Firefox no tiene `animation-timeline`: sin parallax) y dispositivos reales sin probar; el táctil se simuló con Playwright.

---

# Motion V1.1 — pulido (16-nov-2026, rama `feature/reverenza-garment-motion`, sin commit)

Sin efectos nuevos: se corrigen defectos de los existentes. Detalle de la verificación en el informe de la sesión; evidencias en `docs/capturas/MOTION-V11-*.png`.

## Correcciones
1. **Regresión en las tres experiencias** — `data-light` lo usan ya `Plate` (Blake, Crucifixion, Head of Christ) y `EditionsStudy`; el barrido de luz de Motion V1 lo seleccionaba también a ellas y les cambiaba `position: absolute` → `relative`. El barrido usa ahora `data-mo-light`. Verificado: 0 px de diferencia con `data-motion` activo/inactivo en las tres láminas (6 posiciones × 1440 y 390).
2. **Entrada demasiado vacía** — panel y escenario multiplicaban opacidades (+100 ms de retardo): la prenda tardaba ~520 ms en llegar al 60 % de opacidad. Nueva variante `data-enter="product"` (opacidad 360 ms sin retardo, subida 10 px), panel con fundido de 260 ms, aparición general 720→640 ms y subida 24→20 px. Resultado: ~290 ms al 60 % y ~420 ms al 95 %. El escalonado de los elementos secundarios se conserva.
3. **Frente/espalda** — el cruce caía a ~35 % de cobertura (saliente 160 ms, entrante con 80 ms de espera); ahora entrante 300 ms inmediata y saliente 240 ms con 60 ms de retardo → mínimo 0,88. Lógica de carga: se elimina el *timeout* de 1,5 s (podía mostrar un marco vacío), la vista actual permanece hasta que la nueva está cargada y decodificada, el último clic anula cualquier cambio pendiente, y si la espalda falla se queda el frente (el botón lo refleja: `aria-pressed` sigue a la vista pedida).
4. **Catálogo** — con nombres/estados de dos líneas (320–768 px) las líneas rojas de una misma fila quedaban desalineadas 15–43 px; la tarjeta ocupa ahora la altura de su fila y la línea se ancla al fondo (también en `scheduled`, donde sólo mejora la alineación).
5. **Fichas sencillas** — el kicker «PRENDA 04 / 08» se partía en dos líneas a 320 px.
6. **Seguro de `MotionEnter`** — si `IntersectionObserver` no avisa en 1,5 s, todo se muestra (y lo que se monte después).
7. **Títulos** — retirados «experimento V1.4 / V1.6 / V1.6.1» y «Editions study» de los títulos visibles de `/motion-lab/crucifixion`, `/motion-lab/head-of-christ` (neutro a propósito en el HTML estático), su `document.title` y `/motion-lab/editions-study/creditos`. Las rutas de laboratorio no enlazadas (`/motion-lab`, `storyboard`, `reverenza-flow`, `editions-study`) conservan «(experimento)».

## Sin verificar / limitaciones
Dispositivo físico, Safari, Firefox, lector de pantalla y Lighthouse no probados; el `:active` táctil sólo se comprobó con ratón en un contexto `hover: none` (Chrome headless no lo activa con toques sintéticos). El CLS (≤ 0,063 en recorrido rápido) y las tareas largas de carga (≤ 414 ms con CPU ×4) provienen de la lámina de Blake y de la hidratación, no de las fichas.
