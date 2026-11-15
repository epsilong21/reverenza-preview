# Head of Christ V1.6 / V1.6.1 (`/motion-lab/head-of-christ`) — experimento sin aprobar

Rama `feature/reverenza-head-of-christ-v1`, creada desde el checkpoint de Crucifixion V1.5 (`b2115c6`, que incluye Flow V1.3.2 y Editions Study). **Sin commit, sin push, sin publicar.** Solo archivos nuevos; no se tocó Crucifixion, Flow, Editions Study, `garments.ts`, `reveal.ts`, `clock.ts`, `useReveal.ts`, contadores ni fechas.

## Concepto — «La imagen y su ausencia»
La prenda ya contiene la idea: el **frente** es casi puro negro (dos estampados de 10 cm y MSTO en la manga: la ausencia) y la **espalda** lleva la imagen (óvalo gris, rojo en el texto). La experiencia no gira la camiseta (eso es Crucifixion): trabaja con **luz**.

| Momento | Qué es |
|---|---|
| I · Aparición | Campo negro con grano y un plano de luz plata detrás (para que el negro sobre negro se lea como silueta). La espalda REAL de la prenda, oscurecida, con la imagen encendida dentro de un óvalo de luz. Con el scroll (sticky de 190 svh) la luz se retira hacia el rostro y la cámara avanza ×1,5: la imagen vuelve a su ausencia. Título pequeño y editorial (Bodoni, «Head / of *Christ*»), leído por un barrido de luz, no un titular monumental. Sirve como fotograma de campaña estático (movimiento reducido = ese fotograma). |
| II · La luz | **Interacción principal.** La espalda aparece oscurecida; el visitante conduce una luz oval (como el óvalo de la estampa) que concede la imagen por fragmentos, con los píxeles originales. El rastro se apaga en ~1,9 s; las celdas visitadas dejan una huella tenue; el contador «Recorrido» sube; al recorrer ≥ 68 % del óvalo (V1.6: 90 %) la luz se queda encendida, una sola vez (si se apaga, no se reenciende sola). Cuatro fragmentos con cámara ×1,5 (Guido Reni · Corona · Rostro · 1640), «Iluminar todo / Apagar la luz» y «Reiniciar». |
| III · Ficha | Plano claro gris plata (contraste con el negro de la prenda, que ahí sí se lee entera): díptico **Frente · la ausencia / Espalda · la imagen** (en móvil, selector Frente/Espalda), datos de la ficha, insumos reales a tamaño real (aplique de cuero, marquilla, dos estampados frontales), estado «Revelada · a la vista» y navegación (colección, volver a la luz, volver a la prenda). |

## Interacción (II) — cómo se controla
- **Ratón:** la luz sigue al puntero. **Táctil:** arrastrar o tocar; la luz va 56 px por encima del dedo (si no, el dedo la tapa). **V1.6.1:** la ventana usa `touch-action: pan-y` (el documento siempre se desplaza; un toque enciende un punto un instante) y solo en el modo explícito «Explorar con luz» pasa a `none`; se sale con «Salir de la luz», Esc o al alejarse la ventana de la pantalla. (V1.6: `none` permanente en la ventana, ≈ 355 de 390 px de ancho en móvil.)
- **Teclado:** la ventana es enfocable (`role="group"`, aro de foco de 2 px); flechas mueven la luz (Mayús = paso grande), Intro/Espacio enciende o apaga todo, Esc reinicia. Los botones de fragmento y «Iluminar todo/Reiniciar» son la vía accesible completa (≥ 48 px, `aria-pressed`). La nota se anuncia con `aria-live="polite"`; el contador es un `role="meter"` sin anuncios por movimiento.
- **Regreso al inicio:** «Reiniciar» (luz, huella, cobertura, cámara y fragmento) y volver a pulsar un fragmento activo.
- **Movimiento reducido:** sin sticky/dolly, sin barrido del título, sin deriva de sugerencia, sin cámara animada, sin apagado gradual; la ventana empieza **encendida** y, al «apagar», la luz que se dibuja persiste hasta reiniciar.

## Técnica
- `lightEngine.ts` (canvas 2D, sin dependencias): mapa de luz con óvalos suaves que decaen + huella + cobertura; el resultado es `luz ∩ imagen original` (`source-in`), así el color y el grano son los de la prenda (no se redibuja ni se filtra la estampa). Bucle `requestAnimationFrame` solo mientras hay algo que animar y la ventana es visible; pausa con la pestaña oculta. Lienzo ≤ 1280 px de ancho, DPR ≤ 1,5 (× 1,5 de sobremuestreo por la cámara).
- La oscuridad de la «imagen ausente» es CSS (`filter: brightness`) sobre la misma imagen; en la apertura, la luz es una máscara radial sobre una segunda copia (misma URL, una sola descarga).
- Sin Three.js, sin GSAP, sin smooth-scroll: CSS (`@property`, `sticky`, máscaras) + un canvas.

## Recursos originales (todos de `public/reverenza/assets/head-of-christ/`, sin modificar)
`front-trim.webp` (1288×1368), `back-trim.webp` (1288×1347), `detail-04-label-leather-patch.webp` (800×533), `detail-05-label-streetwear-tag.webp` (800×480), `detail-01-print-front-manifesto-1640.webp` (238×136), `detail-02-print-front-guido-reni.webp` (494×250). Ambientales: solo CSS (grano SVG `feTurbulence`, degradados, anillos de línea); **no se descargó ni generó ningún recurso nuevo**.

## Procedencia y derechos (lo que NO se afirma)
- La estampa trasera lleva escrito «Guido Reni», «Head of Christ Crowned with Thorns» y «1640»; el frente, «MANIFESTO 1640» y «Guido Reni · Head of Christ Crowned with Thorns». Se citan **como texto de la estampa**. No se afirma autoría, fecha, procedencia ni significado; «1640» no se presenta como fecha (la ficha técnica no lo documenta). La nota de la ficha lo dice y marca los permisos de reproducción como **pendientes** (`recursos-y-permisos.md`).
- Los textos «La imagen y su ausencia», «La imagen solo existe donde la tocas», «la ausencia/la imagen» y las notas de fragmentos son **propuesta editorial provisional** (describen lo que se ve o la interacción), no copy aprobado.
- Hechos de producto salen de `garments.ts` / la ficha: Oversize, Suiza, negro, estampados de 10 cm (frente), obra de 41 cm (espalda), MSTO 6 cm, confección. Sin precio, sin disponibilidad, sin unidades.

## Protección de la revelación
`HeadOfChristGate` usa `useReveal` (mismo reloj y `revealAt` del catálogo). Sellada → texto neutro «Prenda 03» + `Countdown` real. Verificado sobre el export estático: el HTML y el `<title>` no mencionan la prenda (metadatos neutros a propósito; el título real se fija en cliente al montar); sellada **no se descarga ninguna imagen ni el chunk de la escena**; al llegar la hora con la página abierta, la escena se monta en vivo (chunk + `back-trim.webp`). **Límites:** es ocultación en la interfaz, no protección del archivo (los ficheros siguen en `public/` y el chunk contiene sus rutas, `limitaciones-desbloqueo.md`); y la **URL de la ruta** (`/head-of-christ`) nombra la prenda.

## Limitaciones de calidad
- Los mockups de la ficha son pequeños (espalda ~1042 px nativos): el acercamiento de cámara ×1,5 de la ventana y el dolly del scroll (×1,5) muestran un grano más blando; el grano propio de la estampa lo disimula pero no es nitidez real. La estampa del frente (238/494 px) solo se muestra a tamaño nativo.
- Es mockup plano: no se simuló fotografía. La escena ambiental es oscuridad + una mancha de luz CSS; una sesión real (tela, pliegues, luz) elevaría mucho el resultado. Falta ese recurso.
- La luz da «lo que dice la imagen», no más: sin renders ni segunda fuente de la obra no hay nada que revelar más allá de los píxeles de la ficha.

## Pendientes / defectos conocidos
1. **Sin probar en dispositivo real** (V1.6.1 sigue igual: solo táctil simulado por CDP) (fluidez, `touch-action`, atasco de scroll dentro de la ventana, Safari/Firefox, lector de pantalla). Solo simulación (ver QA).
2. Umbral de revelación calibrado con trazos simulados (68 %, `COMPLETE_AT`); falta validar la sensación con manos reales.
3. Altura total ≈ 4,8–5,4 mil px (hero 190 svh + lectura + ficha): ritmo sin validar con usuarios.
4. Copy provisional (ver arriba); tipografía = la global (Bodoni/Archivo/Plex Mono), sin tipografía propia de la prenda.
5. Mapa mental «Flow ↔ experiencia»: no hay entrada desde Flow (a propósito, V1.6 no se integra); el enlace «← Colección» apunta a `/motion-lab/reverenza-flow#prenda-head-of-christ` (el ancla existe en las salas del catálogo).
6. Lighthouse / LCP / CLS / INP **no ejecutados**.

## Capturas
`docs/capturas/HEAD-OF-CHRIST-V16-ESCRITORIO.png` y `…-MOVIL.png` (carpeta ignorada por Git).

## V1.6.1 — refinamiento de la interacción (sin cambiar el concepto)
- **Oscuridad inicial.** Causa: `brightness(0.15)` sobre una prenda negra en una ventana `#08080a`: luminancia media 0,3/255 (máx. 23), sin pista alguna del área explorable; la luz solo existía bajo el puntero. Corrección: penumbra `brightness(0.19)` (0,3 mostraba ya la cara entera), óvalo de la estampa dibujado como línea fina con punto rojo (límite explorable), huella de recorridos más visible (0,085 → 0,11), deriva de sugerencia más tenue (alfa 0,45) y desplazada hacia el cabello/cuello (no ilumina el rostro), y pista en la ventana hasta la primera interacción. Medido: 4,2/255 (máx. 84).
- **Móvil.** Cabecera compacta (título en 2 líneas; la frase de apoyo queda solo para lectores de pantalla), ventana `min(50svh, 560px)`, y barra de acciones justo bajo la imagen: progreso con marca del umbral, «Explorar con luz», «Iluminar todo», «Reiniciar»; fragmentos de 44 px. A 390×844 imagen + acciones caben en un viewport. El orden del DOM es el visual (progreso → acciones → fragmentos → nota → teclas); en escritorio también.
- **Revelación.** `COMPLETE_AT` 90 → 68 %; encendido más lento (τ 380 ms); disparo único hasta «Reiniciar».
- Hojas: `docs/capturas/HEAD-OF-CHRIST-V161-ESCRITORIO.png` y `…-MOVIL.png`. Sin dependencias nuevas.
