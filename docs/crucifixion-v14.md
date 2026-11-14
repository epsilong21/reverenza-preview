# Crucifixion V1.4 (`/motion-lab/crucifixion`) — experimento sin aprobar

Rama `experiment/reverenza-motion-lab`, sobre el checkpoint Flow V1.3.2 (`8697fd9`). **Sin commit, sin push, sin publicar.** Primera experiencia individual de producto: prueba de que el lenguaje de la apertura puede extenderse a una prenda sin repetir la fórmula (aquí no cuelga de un cable ante un cielo diurno: es una cámara de yeso en sombra, luz cenital y tipografía a gran escala).

## Concepto — «La materia y el sacrificio»
Hueso, sombra profunda y rojo. Tres planos reales: (1) cámara de yeso (estatuas y cornisa) desenfocada por profundidad de campo; (2) el nombre en Bodoni, con degradé hueso→carmesí, detrás de la prenda; (3) la camiseta, protagonista (≈ 650 px de ancho en 1440×900; ≈ 380 px en 390 px de pantalla, limitada por el ancho). El rojo viene de la propia estampa y de la luz, no de rellenos.

## Interacción (estado único `view` → cámara y luz en CSS por `data-view`)
| Momento | Qué pasa |
|---|---|
| I · Encuentro | Llegada de ~2 s: se enciende el haz, el nombre sube letra a letra y la prenda emerge de la sombra. Después aparecen interfaz y descripción. |
| II · Exploración | **Frente ⇄ Espalda** (giro por escala X, sin 3D inventado). **Acercamientos con cámara propia:** *Marquilla* (frente) y *Cuero* (espalda): la cámara empuja al punto y se abre el detalle REAL de la ficha a su tamaño natural; *La obra*: la cámara se acerca a la estampa y la luz se estrecha sobre ella (el resto de la tela se apaga y el haz se vuelve carmesí). |
| III · Información | Papel hueso: nombre, corte, tela, color, estampado, manga, confección, estado «Revelada · a la vista», regreso a la colección y «Volver a la prenda». |

Controles: botones Frente/Espalda y chips de acercamiento (≥ 44 px), puntos sobre la prenda (solo puntero), teclas ← → (girar) y Esc (salir), deslizar horizontal en táctil. Sin hover imprescindible. Paralaje de puntero solo con ratón real y sin movimiento reducido. `prefers-reduced-motion`: sin llegada, sin paralaje ni pings; los cambios son inmediatos (sin retardos).

## Recursos
- **Producto (sin modificar):** `public/reverenza/assets/crucifixion/` → `front-trim`, `back-trim`, `detail-03-label-streetwear-tag` (marquilla delantera, 800×480), `detail-04-label-leather-patch` (aplique, 800×533), `detail-02-print-back` (recorte de la obra, 426×592, solo en la ficha). Los acercamientos usan los insumos de la ficha **a ≤ 100 % de su tamaño**; «La obra» amplía el mockup hasta ≈ 1,3× (escritorio) / 1,75× (móvil) sobre una prenda que ya se muestra por debajo de su resolución nativa.
- **Ambiental (separado):** `public/crucifixion-v14/chamber.webp` (45 KB), derivado por `scripts/make-crucifixion-v14.mjs` del fresco de `editions-study/sky-b.webp` (Tiepolo, foto Myriam Thyes, CC BY-SA 4.0; crédito visible en la ficha y en `editions/credits.ts`). Se probó aislar el manto carmesí como cortina y se descartó (quedaba como una mancha).

## Protección de la revelación
`CrucifixionGate` lee `useReveal` (mismo reloj y `revealAt` de `garments.ts`). Sellada → texto neutro «Prenda 02» + `Countdown` real y ninguna petición de la prenda; la escena (`ssr: false`) se pide solo al estar revelada, y se monta en vivo si la hora llega con la página abierta. El HTML exportado no menciona la prenda. **Límite conocido** (`limitaciones-desbloqueo.md`): es ocultación en la interfaz; los archivos siguen en `public/` y el chunk contiene sus rutas.

## No tocado
`reverenza-flow`, `Collection`, `Nav`, `GarmentRoom`/`Plate`, `garments.ts`, `reveal.ts`, `clock.ts`, `useReveal.ts`, contadores y fechas. Solo archivos nuevos (+ este doc y el script).

## Pendientes / defectos (ver informe)
Resolución del mockup, ancla de regreso en Flow, fotografía y fondo originales, fluidez sin medir en dispositivo real. Capturas: `docs/capturas/CRUCIFIXION-V14-{ESCRITORIO,MOVIL}.png` (carpeta ignorada por Git).
