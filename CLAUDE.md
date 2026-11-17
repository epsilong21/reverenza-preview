# LANDING MANIFESTO — Contexto persistente

Raíz: `C:\Users\Usuario\Documents\Codes\LANDING MANIFESTO`. Proyecto independiente; todo (código, deps, assets, docs) vive aquí.

> **CORRECCIÓN DE CONCEPTO (vigente):** la landing es de **REVERENZA**, una colección de **ropa** de MANIFESTO / MNFSTO ART DEPT (8 prendas, fuente: `references/FICHA TÉCNICA REVERENZA.pdf`). Las 4 tablas de skate de la primera iteración son **material complementario**, no el producto protagonista. Esa primera versión está respaldada en `archive/v1-tablas-skate/`.

## 1. Identidad
**MNFSTO — ART DEPT** (marca de MANIFESTO: arte + moda + cultura skate + diseño). Colección: **REVERENZA**. No inventar nombres comerciales ni un significado oficial de REVERENZA (cualquier narrativa es *propuesta editorial*, no manifiesto aprobado). La ficha técnica incluye en una estampa el texto "REVERENZA · MSTO SINCE 2021"; no es una definición.

## 2. Objetivo
Campaña editorial/cinematográfica de moda contemporánea (no tienda genérica, no galería donde la ropa sea secundaria): las prendas son las protagonistas, se descubren por scroll y por revelaciones temporales independientes. Referencia de calidad: https://www.shopify.com/editions/winter2026 (nivel, no copia; WebFetch solo da estructura).

## 3. Separación respecto a MANIFESTO ART
Existe otro repo ("MANIFESTO", web artística) trabajado por otra sesión en VS Code. PROHIBIDO: modificarlo, tocar sus `CLAUDE.md`, usar sus ramas/remoto, commitear allí, detener sus servidores, copiar sus archivos sin autorización. Puertos: **4100** para preview; evitar 3000 y 4010.

## 4. Las 8 prendas (ficha técnica)
Orden = orden del PDF (`src/data/garments.ts`). Detalle completo, variantes ortográficas y discrepancias en `docs/reverenza-fichas.md`.
| # | Prenda | Corte | Tela / color |
|---|---|---|---|
| 1 | Blake Ancient | Oversize | Candem (negro lavado) |
| 2 | Crucifixion (ficha: "Crusifixion") | Oversize | Suiza (crudo) |
| 3 | Head of Christ | Oversize | Suiza (negro) |
| 4 | Saint Peter | Oversize | Suiza (negro) |
| 5 | Madonna | Regular | Suiza (azul grisáceo) |
| 6 | Pedrería (ficha: "Pedreria") | Regular | Suiza (crudo) |
| 7 | Cortes | Oversize | Guadua (taupe) |
| 8 | Mesh negra | Mesh femenina | Padua (negro) |

Reglas de datos: `plannedUnits` = producción PLANIFICADA, **no stock**, no se muestra. El precio unitario de Blake Ancient figura solo en la ficha y en `docs/reverenza-fichas.md`; **no está en `src/`** (todo lo de `garments.ts` viaja en el bundle público) y no se publica sin aprobación. No inventar precios, fechas de lanzamiento ni disponibilidad. Las imágenes son **mockups del PDF** (provisionales), extraídos con `scripts/extract-reverenza.mjs` a `public/reverenza/`.

## 5. Complementos (tablas de skate)
Bacon · Medusa · Basquiat · Blake (`src/data/complements.ts`, `public/prototype/`, recortes de `references/tablas-manifesto-referencia.png`). Sección secundaria; relación comercial con REVERENZA **sin confirmar**. No redibujar ni distorsionar.

## 6. Revelaciones temporales
- Estados: `soon` (sin fecha) · `countdown` (fecha futura; `intense` ≤ 48 h) · `revealed`. Derivados de `revealAt` ISO 8601 con zona (`src/lib/reveal.ts`, puro; test: `npm run test:reveal`).
- Un solo reloj compartido (`src/lib/clock.ts`: 1 intervalo, pausa con pestaña oculta); hooks `useReveal/useAllReveals` (`src/lib/useReveal.ts`) aceptan cualquier `{id, revealAt}` → reutilizable en futuras colecciones.
- Contador independiente por prenda; el scroll solo presenta, no toca el tiempo; recargar no reinicia (fecha absoluta); la revelación ocurre en vivo (telón + destello + apertura suave).
- Fechas actuales = **DEMO** (marcadas en `garments.ts`). Blake y Crucifixion pasadas (reveladas); Head of Christ ≤ 48 h (12-nov-2026 19:00Z); Saint Peter, Madonna, Pedrería en días; Cortes y Mesh sin fecha.
- **Limitación** (`docs/limitaciones-desbloqueo.md`): el estado usa la hora del dispositivo; ocultar visualmente ≠ proteger el archivo. Las salas selladas dibujan una *silueta* (máscara CSS) y no descargan la imagen, pero los archivos siguen en `public/`. Secreto real = hora de servidor + no publicar el asset antes. Sin backend sin aprobación.
- Modo de prueba solo en desarrollo: `DevPanel` (cargado por `DevTools.tsx` con import dinámico tras `NODE_ENV === 'development'`; verificado que NO está en `out/`).

## 7. Arquitectura
Next.js 16 (App Router) + TypeScript strict + Tailwind v4 + CSS Modules, `output: 'export'` (estático, `images.unoptimized`). GSAP + ScrollTrigger solo para scrub (hero y salas); lo demás CSS (`@media (scripting: enabled)` → sin JS todo visible) + IntersectionObserver. Sin Three.js ni smooth-scroll. Leer `node_modules/next/dist/docs/` antes de codificar (`AGENTS.md` lo exige; lo regenera `next dev`).
- `src/data/garments.ts` — configuración central (8 prendas: datos de ficha, tema, `presentation {layout, effect}`, `revealAt`).
- `src/lib/effects.ts` — efectos de apertura V1 (`aperture | curtain | iris | diagonal`) como pares clip-path.
- `src/components/`: `Nav`, `Hero` (**V2**: campo negro, REVERENZA + UNA prenda monumental en marco de línea fina + índice de láminas I–VIII), `Collection` (intro + índice vivo), `GarmentRoom` (calcula estado y elige presentación) → **`Plate` (lámina V2, un solo componente para sellada / desbloqueo en vivo / revelada)** o salas V1 `RevealedRoom` / `SealedRoom`; `PlateFrame` (marco SVG que se dibuja, con trazo de progreso), `Agenda`, `Installation` (V2.4 «Objetos de culto»: las 4 tablas; sustituye a `Complements`/`BoardArt`), `Countdown`, `BoardArt`, `Footer`, `DevPanel/DevTools`.
- **Una arquitectura, variaciones por datos.** Una prenda usa la lámina V2 si tiene `presentation.plate` (numeral, pie, detalle de estampa, señalizaciones frente/espalda con x/y en %). Hoy: Blake Ancient (I) y Head of Christ (III). El resto sigue en V1 hasta que se apruebe la dirección. Extender = añadir `plate` en `garments.ts`, sin tocar componentes.
- Detalles de implementación V2 que conviene conocer: los estados iniciales de los tweens del scrub también se declaran en CSS (`.plate[data-scrub='true'] …`) porque ScrollTrigger puede revertir estilos en línea al hacer refresh; los tweens de letras llevan `y: 0` explícito (GSAP pliega el `translateY` de CSS); las señalizaciones solo animan opacidad (GSAP pliega la propiedad `translate` del `li`); el timeline se ancla a duración 1 (`tl.set({}, {}, 1)`) para que `TURN`/`SETTLED` sean fracciones literales del scroll; el botón "Ver espalda" desplaza la página al punto del giro cuando hay scrub (una sola fuente de verdad) y alterna por CSS cuando no lo hay.
- Scripts: `extract-reverenza.mjs` (PDF→webp, requiere `npm i --no-save mupdf`), `make-silhouettes.mjs`, `crop-prototype.mjs` (tablas), `test-reveal.mts`, `serve-out.mjs` (preview ligero de `out/`).

## 8. Convenciones
TypeScript strict; componentes pequeños; datos separados de presentación; HTML semántico; un solo `h1`; fuentes vía `next/font` (Bodoni Moda sin eje óptico, Archivo, IBM Plex Mono — provisionales); imágenes con dimensiones; dependencias solo si ahorran trabajo real. `archive/` queda fuera de tsconfig/ESLint.

## 9. Responsive
Mobile-first, 320→2560. Comprobado: 320/360/390/430/768/1440/1920 y 844×390 horizontal. **Cero scroll horizontal accidental**; sin `overflow-x:hidden` global (recortes locales con `overflow: clip` solo donde el bleed es intencional: hero, secciones con rotaciones). Escenarios sticky desactivados con `max-height: 560px` y con `prefers-reduced-motion`.

## 10. Accesibilidad
Teclado completo (botón frente/espalda con `aria-pressed`, ficha en `<details>`), foco visible, contraste a revisar con lector real, contadores con `<time>` + texto sin `aria-live` por segundo, `prefers-reduced-motion` respetado (sin scrub, cinta desplazable nativa), contenido esencial no depende de animación.

## 11. Git
Repo local `main`, **sin commits** y sin remoto. Sin push ni despliegue. Commits solo si el propietario lo pide. `references/FICHA TÉCNICA REVERENZA.pdf` pesa ~54 MB: decidir `.gitignore`/LFS antes del primer commit. Nada destructivo.

## 12. Decisiones aprobadas
- Stack (§7), sin Three.js, scroll nativo, export estático.
- Dirección: campaña de moda y arte contemporáneo; blanco hueso + negro profundo + acentos cálidos; secciones claras/oscuras alternas; cada prenda cambia la atmósfera de su sala. Sin habitaciones 3D ni puertas.
- Contadores: fecha independiente por prenda; >48 h días·horas·min, ≤48 h horas:min:seg.
- REVERENZA como protagonista absoluto del hero; tablas = complementos.
- **Dirección V2 "Láminas"** (en revisión del propietario, no aprobada): la colección como carpeta de láminas numeradas (I–VIII); marco de línea fina que se dibuja, numeral romano fantasma, campo negro con luz cálida en el hero, la prenda "gira" frente→espalda (scaleX, sin 3D), detalles reales de la ficha señalados con puntos numerados y líneas guía hacia los márgenes, detalle de estampa (recorte de ficha) al girar; lámina sellada con título "redactado", silueta tramada, línea de escaneo, contador monumental y marco que se pinta con el acento en las últimas 48 h; desbloqueo en vivo como acontecimiento (la cuenta se apaga → haz de luz → el velo se abre desde esa línea → nombre → detalles). Ver `docs/direccion-artistica.md` (auditoría V1 y criterios de extensión) y `docs/capturas/`.
- Propuestas NO oficiales (copy provisional): frases de `Collection` ("Ocho prendas. … está(n) a la vista"), textos de salas selladas, pies de lámina (tomados de lo que dice la propia estampa).

## 13. Estado actual
**V2 (prototipo acotado, pendiente de evaluación del propietario):** hero rediseñado, lámina de Blake Ancient (prenda de referencia) y lámina sellada/desbloqueo de Head of Christ. El resto (Collection, Agenda, Complements, 6 prendas en salas V1) sigue como en la primera versión REVERENZA. Verificado sobre el export estático: typecheck, lint, test de reveal, build; batería Playwright V2 (estados con reloj simulado, desbloqueo en vivo con coreografía, recarga, scroll adelante/atrás, botón con y sin scrub, teclado, movimiento reducido, sin overflow en 320/390/430/768/1440/1920/844×390, consola limpia). Capturas comparativas V1/V2 en `docs/capturas/`. Copias previas en `archive/v1-tablas-skate/` y `archive/v1-reverenza/`. **Sin commits.** Preview: `npm run build && npm run preview` (4100) o `npm run dev`.
Nota de entorno (10/11-nov-2026): el puerto 4100 lo ocupaba un `next dev` ajeno a esta sesión; la QA se sirvió desde `scripts/serve-out.mjs out 4101`. La máquina tenía <1 GB libre: preferir el export estático a `next dev`.

**V2.4 (sin aprobar):** instalación sticky+scrub de las 4 tablas (muro con profundidad CSS, <dialog> de vista de cerca, versión móvil/reducida estática). Detalle y recursos que faltan en `docs/direccion-v2.4.md`. Respaldo previo: `assets-src/backup-pre-v2.4/` (ignorado).

**Presentación V2 (rama `feature/reverenza-presentation-all8`):** modo de build `REVERENZA_MODE=presentation` (ocho prendas reveladas, sin contadores ni Agenda) y `scheduled` (original). Landing = apertura Flow + catálogo + 8 prendas (3 láminas + 5 `GarmentSheet`) + complementos + info + créditos; se publica con `npm run build:pages` en `epsilong21/reverenza-preview`. Detalle en `docs/presentacion-v2.md`. Sin merge a main.

**Motion V1 + V1.1 (rama `feature/reverenza-garment-motion`, aprobada visualmente por el propietario como versión de presentación; sin merge a main):** lenguaje de movimiento común para las ocho prendas (tokens `--mo-*` en `globals.css`, `data-enter` + `<MotionEnter/>`, cambio frente/espalda en `GarmentSheet`, hover/táctil del catálogo, parallax CSS solo escritorio). No toca las tres experiencias ni el modo `scheduled`. Detalle en `docs/motion-pass-v1.md`.

## 14. Pendiente
- **Decisión del propietario sobre la dirección V2** (hero, lámina, revelación). Si se aprueba: extender `plate` a las otras 6 prendas (criterios en `docs/direccion-artistica.md`), rehacer `Collection`/`Agenda`/cierre con el mismo lenguaje (marcos, numerales), retirar las salas V1.
- Ritmo: la lámina revelada ocupa 300svh y la sellada 150svh; el hero 240svh. Ajustar tras recorrerlo.
- Fotografía final / renders reales de las prendas (hoy mockups del PDF; Blake back ≈ 380 KB sin optimizar), variantes AVIF, imágenes móvil.
- Fechas oficiales; decidir si se muestran precios/tallas (no confundir producción planificada con stock).
- Diseño propio de cada sala más allá de layout/efecto/tema (p. ej. detalles de estampa con las "obras" extraídas: `*-art.webp`, aún sin usar).
- SEO/OG/sitemap (hoy `noindex`), Lighthouse/DevTools (LCP/CLS/INP) — **no ejecutados** —, lector de pantalla, Safari/Firefox, dispositivos reales.
- Permisos de imagen de obras (Blake, Bacon, Dalí, etc.) antes de publicar (`docs/recursos-y-permisos.md`).

## 15. Recursos necesarios
Fotos/renders finales de las 8 prendas (frente/espalda/detalle), logo oficial suelto, fechas definitivas, copy aprobado, política de precios y enlaces, permisos de reproducción de las obras estampadas, confirmación de si las tablas forman parte comercial de REVERENZA.
