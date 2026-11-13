# Editions study (`/motion-lab/editions-study`) — experimento, sin aprobar

Rama `experiment/reverenza-motion-lab`. No forma parte de la landing. Sin commit/push.

## Concepto
Un **techo pintado** visto desde abajo. Las prendas **cuelgan de él con un cable**; la cámara empuja hacia el orbe de Blake, **lo atraviesa** y emerge en otro cielo donde cuelgan Blake (plano lejano) y Crucifixion (plano cercano). Las cuerdas se recogen y cuatro tablas cruzan el cielo en distintos planos.

## Recursos utilizados
| Capa | Archivo (`public/editions-study/`) | Origen | Licencia |
|---|---|---|---|
| Cielo A + primer plano (cornisa/figuras) | `sky-a.webp`, `fg-a.webp` | G. B. Tiepolo, *Asia* (Residencia de Würzburg), foto de Myriam Thyes, Wikimedia Commons `Tiepolo-residence-wuerzburg-asia.jpg` | **CC BY-SA 4.0** (la pintura es dominio público; la fotografía no) |
| Cielo B | `sky-b.webp` | G. B. Tiepolo, *África y Europa*, foto de Myriam Thyes, `Tiepolo-residence-wuerzburg-africa-europe.jpg` | **CC BY-SA 4.0** |
| Orbe | `orb.webp` | W. Blake, frontispicio de *Europe a Prophecy* (1794), copia K, `Europe a Prophecy copy K plate 01.jpg` | Dominio público (según Commons) |
| Prendas | `/reverenza/assets/{blake-ancient,crucifixion}/front-trim.webp` | Mockups del PDF (provisionales), sin tocar | — |
| Tablas | `/prototype/{blake,bacon,medusa,basquiat}.webp` | Recortes del propietario, sin tocar | — |

Originales descargados en `assets-src/editions-study/raw/` (ignorado por Git; incluye `athens.jpg`, no usado). `node scripts/make-editions-study.mjs` regenera las capas.

⚠ **Licencias:** CC BY-SA exige atribución (hay línea de crédito en la escena) y que las adaptaciones se compartan con la misma licencia. Para una landing comercial **conviene sustituir** los dos cielos por una reproducción de dominio público/propia o por un fresco encargado. Antes de publicar también hay que decidir si estampas con derechos (Bacon, Dalí) pueden usarse en campaña (`docs/recursos-y-permisos.md`).

## Cámara
- Un `ScrollTrigger` (scrub 0,7) fija un escenario de 100 svh dentro de una sección de 900 svh (800 svh de recorrido).
- Capas con distinta escala/desplazamiento (paralaje): cielo A, orbe, título, primer plano A (cornisa y figuras que **ocluyen** el título y la parte baja), prendas, cielo B, tablas con `rotationX/Y` (3D CSS).
- 0–.12 apertura · .12–.30 empuje lento · .30–.56 **transformación**: el orbe escala ×8 hasta llenar el encuadre (destello), cielo A y primer plano se alejan, cielo B emerge, Blake se retira al plano lejano · .56–.70 Crucifixion desciende · .80 las cuerdas se recogen · .82–1 tablas.
- Movimiento ambiental independiente del scroll (CSS en capas internas, para no chocar con los transforms de GSAP): balanceo de las prendas, respiración del orbe, deriva de los cielos, flotación de las tablas. Se pausa fuera de pantalla.
- Móvil / pantallas verticales: misma escena con otra colocación (orbe más pequeño, Blake y Crucifixion a otra escala, tablas apiladas). Pantallas bajas (<480 px de alto), `prefers-reduced-motion` y sin JS: tres secciones estáticas.

## Qué falta para acercarse de verdad a la referencia
1. **Escenografía propia**: ilustración/pintura original (o fotografía) del techo con capas separadas (cielo, nubes, figuras, arquitectura) con canal alfa, en vez de un recorte de foto. Hoy no se puede separar una nube de otra ni mover figuras sueltas.
2. **Prendas**: fotografía de producto (o render fiel) con perfil real, caída de tela y caras laterales; hoy son mockups frontales planos.
3. **Tablas**: renders con grosor y vista en perspectiva real; hoy son vistas cenitales planas.
4. **Iluminación coherente**: pases de luz/sombra pintados por escena (hoy filtros CSS).
5. Dirección de movimiento más allá del scrub (secuencias prerenderizadas o WebGL solo si se justifica).

## V1.1 — corrección visual (sin reconstruir la escena)
Cambios en `EditionsStudy.tsx` / `.module.css`; mismos recursos, misma estructura y misma distancia de scroll (900 svh).

1. **Título.** Causas del recorte: (a) el `stagger` de entrada solo ponía a 0 la primera letra (en p=0 se veía «EVERENZA»); (b) al salir se escalaba ×1,3 desde el centro y se recortaba por la izquierda; (c) el primer plano pintado (`fg-a`) iba por encima y lo velaba con la banda de nubes. Ahora: sin animación de entrada, sin `scale` al salir (solo fundido + ligero ascenso), título por encima del primer plano, ancho acotado (escritorio `7,8vw`, termina antes de la prenda; móvil `12,4vw`, centrado, en banda de cielo libre con el orbe más pequeño y más bajo).
2. **Transición ámbar.** Causas: orbe a ×8 opaco, cielo B visible demasiado tarde y destello a pantalla completa (0,88) por encima de todo. Ahora: el cielo B ya está debajo desde .30; el orbe se **disuelve desde su punto de zoom** (máscara radial `--h`, .37–.52) y deja ver el segundo cielo a través; el cielo A y el primer plano se funden .40–.48; el destello es un acento radial localizado (máx. 0,5, ≈ .455–.545) **por debajo de las prendas**. Easing del orbe `power1.in` (menos aceleración final).
3. **Integración.** Prendas: charco de luz cálida detrás, sombra proyectada coherente (luz desde arriba a la derecha → sombra abajo-izquierda, larga + contacto), filo de luz fino, virado cálido leve, Blake lejano menos oscuro/borroso. Tablas: misma inclinación general (≈ −5…−11°), 3D casi nulo (≤ 4°, sin deformar), orden y sombra por profundidad (`d`), paralaje de asentamiento, ancho máx. 860 px (≤ resolución útil), z-index por profundidad. Salida de prendas y entrada de tablas ajustadas para que no coexistan.
4. **Móvil** (coreografía propia): título legible y completo (320/390/430), orbe 60 svh bajo el título, prendas con otra colocación, tablas en zigzag compacto sobre el texto de cierre, scrim inferior más fuerte.

Capturas: `docs/capturas/editions/v1.1-*`. Defectos conocidos al final del documento de entrega (no aprobado por el propietario).

### Validación V1.1 (12-nov-2026) — qué se comprobó y qué no
- `typecheck` y `lint`: limpios. El export `out/` (18:34) es posterior a la última edición de `EditionsStudy.tsx` (18:33); no se reconstruyó al validar.
- Playwright (Chrome del sistema) sobre `out/` servido en 4100, barrido de scroll ida y vuelta en 320, 390, 430, 844×390, 1440 y 1920: `overflowX = 0`, 0 errores de consola, 0 peticiones fallidas, título completo dentro del viewport en cada paso, y ningún fotograma plano (desviación típica de luminancia ≥ 41; el estado ámbar anterior era casi uniforme).
- Reversibilidad: con las animaciones CSS ambientales congeladas, el mismo punto de scroll da el mismo fotograma de ida y de vuelta (Δ = 0,0; 0,0–0,4 en p = 0,1).
- Nota sobre las hojas de captura: el scrub (0,7 s) va por detrás del scroll; capturas con menos de ~1,3 s de asentamiento muestran un progreso distinto del etiquetado (la hoja fina anterior mostraba un corte falso entre .44 y .45). Las hojas `v1.1-transicion-fina-*-0.40-0.56.png` se tomaron con 1,5 s. Las hojas «antes/después» se tomaron con asentamiento más corto: sirven para comparar, no para fijar posiciones exactas.
- **No verificado:** fluidez real del movimiento (frame rate, jank, comportamiento con el dedo en móvil real), Safari/Firefox, lector de pantalla. Solo se observaron capturas y métricas de píxeles.

## Publicación de la vista previa (GitHub Pages)
Demo pública: https://epsilong21.github.io/reverenza-preview/ · repo público `epsilong21/reverenza-preview` (solo build estático; el código fuente vive en este repo privado). Corresponde a V1.1 (commit público `ee8a7bb`).
1. `PAGES_BASE_PATH=/reverenza-preview npm run build` (en Git Bash anteponer `MSYS_NO_PATHCONV=1`). Activa `basePath` + `trailingSlash` y escribe en `.next-pages/` (no pisa `out/`); `NEXT_PUBLIC_BASE_PATH` prefija a mano los `src` de `<Image unoptimized>` y `NEXT_PUBLIC_PREVIEW` oculta «← Motion Lab» y muestra «Vista previa experimental».
2. Copiar a la carpeta del repo público solo: `motion-lab/editions-study/**`, `404.html`, `icon.svg`, los archivos de `_next/static` alcanzables desde esas páginas (cierre transitivo por nombre) y los assets de `public/` realmente usados (`editions-study/*`, `prototype/*.webp`, `reverenza/assets/{blake-ancient,crucifixion}/front-trim.webp`). Añadir `.nojekyll`, `robots.txt` (Disallow), `index.html` de redirección relativa a `motion-lab/editions-study/`, README y CREDITS.
3. Borrar `.next-pages/` tras copiar (ESLint lo escanea) y probar con un servidor con prefijo antes del push. Créditos de la demo: `/motion-lab/editions-study/creditos/`.
