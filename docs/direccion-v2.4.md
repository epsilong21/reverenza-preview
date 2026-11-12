# V2.4 — de láminas sueltas a campaña (primera intervención)

> **V2.4.1:** el puente Blake → Crucifixion fue RECHAZADO por el propietario y se eliminó (se restauró la continuidad de V2.3). Las secciones sobre el puente son solo histórico. La instalación sigue en revisión.

> Estado: propuesta implementada, **sin aprobar**. Provisional como todo el prototipo.

## Qué se pudo verificar de la referencia (Shopify Editions Winter 2026)
- **Verificado (texto de la página, WebFetch):** es la «Renaissance Edition»; las tablas de skate son el contexto recurrente de los ejemplos; un único scroll largo con ritmo alterno de bloques con medio visual y bloques solo texto; menú de anclas y enlaces de retorno; vídeos/imágenes en bucle por bloque.
- **No verificable:** la grabación `landing.love/sites/shopify-2/` devolvió HTTP 403 y WebFetch solo entrega estructura, no movimiento ni imagen. Por tanto **no se pudo observar** profundidad, transiciones claro/oscuro, ni el movimiento entre escenas. Los principios de composición (escenas completas, planos, ritmo, luz) se tomaron del encargo del propietario, no de una inspección visual. No se copió ni descargó nada.

## Diagnóstico: por qué se sentía vacío
1. **Cierre = tres cortes duros seguidos:** lámina clara (Mesh) → Agenda negra → Complementos hueso → pie negro. Cada bloque era una caja sin relación con la anterior.
2. **Las tablas eran una cuadrícula 2×2 de ~420 px sobre hueso:** miniaturas con una sombra, sin escena, sin jerarquía; no se podía mirar una sola.
3. **Blake → Crucifixion:** corte directo ocre → marrón oscuro; la lámina I terminaba con un tramo sin contenido.
4. Fondos planos con números/etiquetas como único relleno.

## Concepto
**Objetos de culto** (nombre propuesto por el propietario, no oficial): una sala de exposición oscura. La luz cenital abre la sala, cuatro tablas cuelgan en vertical a distinta profundidad y cada una puede mirarse de cerca. Jerarquía: producto (tablas) → luz/profundidad (contexto) → texto editorial mínimo (columna izquierda). REVERENZA sigue siendo la protagonista: la instalación solo ocupa 360 svh de scroll y el texto aclara que su relación con REVERENZA está por confirmar.

## Instalación (`src/components/Installation.tsx`)
| Estado | Scroll (p) | Qué ocurre |
|---|---|---|
| I Entrada | 0–0.16 | El negro de la Agenda se ilumina: haz cenital, línea de suelo que se dibuja, título. |
| II Revelación | 0.12–0.64 | Cada tabla emerge del fondo (z, brillo, opacidad) de forma escalonada; perspectiva común + ligera deriva de cámara. |
| III Exploración | ≥ 0.66 | Clic/teclado en una tabla → `<dialog>` modal: la tabla gira de vertical a horizontal, nombre, texto impreso en la tabla, descripción visual, enlace «misma obra que la prenda» (Blake I, Crucifixion II), Anterior / Vista general / Siguiente, flechas y Esc. |
| IV Salida | 0.84–0.97 | La luz se retira y las tablas retroceden hasta el negro exacto del pie (sin corte). |

- Sin Three.js: CSS 3D (perspective + translate3d/rotateY) + SVG no necesario; GSAP escribe 6 variables CSS en un único elemento.
- Las tablas se muestran **a ≤ resolución nativa** (≈850–930 px de largo; en el muro ≤ 66 svh, en la vista de cerca ≤ 880 px) y **sin deformar**: solo rotación 90° (como cuelgan en una tienda).
- Imágenes con `loading="lazy"`; no hay vídeo ni WebGL ni render continuo (solo mientras se hace scroll).

## Móvil / estático (`< 900 px`, movimiento reducido o alto < 561 px)
Composición propia, no una reducción: sala oscura con haz, título, y las tablas **horizontales a ancho completo, escalonadas (±1.5° y desplazamientos alternos)** que se revelan al entrar en pantalla (solo CSS + un `IntersectionObserver`). Tocar una tabla abre el mismo visor (botones ≥ 48 px, nada depende del hover). Sin sticky ni 3D. Con movimiento reducido solo desaparecen las animaciones.

## Puente Blake → Crucifixion (`src/components/Bridge.tsx`)
La obra trasera de la ficha de Blake (detalle real, 534×718, a ≤ tamaño nativo) queda quieta mientras su fondo oscuro **crece como un rectángulo** hasta cubrir la pantalla y vira (color-mix) al marrón de Crucifixion con un resplandor cálido; la obra se disuelve y aparece «II · Crucifixion · Francis Bacon · 1933». Un solo punto de intervención, ~65 svh de scroll anclado, sin cambiar la altura de ninguna lámina. En móvil/reducido: banda estática con degradado.

## Recursos que faltan para subir la calidad
- **Tablas:** imágenes individuales en alta resolución (idealmente ≥ 2400 px de largo, de frente y a 3/4) o renders/fotos reales de cada tabla; hoy son recortes de 850–930 px de una hoja de 1080×1350. Con ellas se podría hacer una vista de cerca con zoom real y mostrar el canto/forma real de la tabla (hoy la forma es la del recorte con esquinas redondeadas).
- Confirmación de si las tablas son producto, edición o material de campaña (determina enlaces y textos), y fechas/precios **si** procede (hoy no se muestra nada).
- Permisos de las obras (Blake, Bacon, Caravaggio?, Basquiat): ver `docs/recursos-y-permisos.md`. La autoría de «Medusa» no consta impresa en la tabla (solo una firma manuscrita): no se atribuye.
- Fotografía/render final de prendas para escenas (prenda + objeto en una misma composición).
- Si se quiere escena aún más rica: fotografía de ambiente (muro, luz, suelo) o texturas reales; se evitó inventarlas.

## Limitaciones conocidas
- La instalación es CSS 3D de baja geometría (4 planos): da paralaje y profundidad, no iluminación física; las sombras son aproximaciones.
- Las tablas se ven rotadas 90° en el muro: el rótulo «MNFSTO» se lee de abajo arriba (como en una tienda).
- Aún no se ha medido rendimiento con Lighthouse/DevTools ni probado en dispositivos reales.
