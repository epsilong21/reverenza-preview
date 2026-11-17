# Assets REVERENZA — lote desde la ficha técnica

Generado con `scripts/reverenza/build-assets.mjs` a partir de `references/FICHA TÉCNICA REVERENZA.pdf` (8 páginas, una por prenda).
Salida pública: `public/reverenza/assets/<prenda>/*.webp`. Inventario interno (no se publica): `scripts/reverenza/assets-manifest.json` (medidas, escala aplicada, origen en el PDF).
**PNG maestros:** `assets-src/reverenza/<prenda>/*.png` (local, **ignorado por Git y fuera de `public/`**, ≈39 MB). El script solo escribe PNG ahí y aborta si detecta algún PNG bajo `public/`, así que regenerar no los vuelve a meter en `out/`.
**Material provisional:** son mockups de la ficha, no fotografía final de producto. No se ha usado IA generativa ni se ha redibujado nada.

## Cómo se obtuvo

- El PDF guarda cada mockup como imagen RGB + **máscara suave** (alfa real). Se usa esa máscara como canal alfa: el fondo desaparece sin rellenos por color y los bordes conservan su antialiasing original. Los píxeles de color no se tocan.
- Se recorta al contenido (alfa > 12; las motas casi transparentes se ponen a 0) y se encuadra con `contain` en un lienzo uniforme de 1400×1500 px (margen 4 %), cada vista por separado.
- Escalado Lanczos con tope ×1,5 (nunca se amplía más aunque quepa); donde el mockup ya era mayor que el lienzo se reduce.
- Detalles de la ficha (estampas, parches, marquillas): píxeles originales, **sin escalar**. Recortes del mockup: ídem.
- Frente y espalda no se «infirieron» del layout: son dos imágenes incrustadas distintas por página; se asignan por posición (izquierda = «Delantero», derecha = «Posterior») y se confirmó visualmente.

## Convención de archivos (por prenda)

| Archivo | Contenido |
|---|---|
| `front.png/.webp`, `back.png/.webp` | Vista en lienzo uniforme 1400×1500, fondo transparente. Intercambiables entre sí (mismo encuadre) |
| `front-trim.*`, `back-trim.*` | La misma vista recortada al contenido (sin margen), para componentes que dimensionan por proporción |
| `detail-NN-print-*` | Estampas reales de la ficha (delantera/trasera) |
| `detail-NN-label-*` | Parches y marquillas (insumos de la ficha) |
| `detail-NN-crop-*` | Recortes del propio mockup (cuello trasero, manga) |

PNG (en `assets-src/`) = máster sin pérdida a tamaño completo; WebP (en `public/`) = web (calidad 88 prendas / 92 detalles, alfa 90). Parches y marquillas (`label-*`) se publican acotados a 800 px de ancho (se muestran a ~250 px); el PNG conserva el original.

## Inventario por prenda

### Blake Ancient (`blake-ancient/`)

- Tipo: Camiseta oversize · Color base: Candem · negro lavado · Origen: Página 1 de la ficha
- Notas: Gris/negro desgastado; el estampado trasero es la obra de Blake con numerales rojos.
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 1162x1211 | ×1.11 | 1400×1500 | 980 KB | 133 KB |
| back | 931x990 | ×1.38 | 1400×1500 | 716 KB | 156 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front` | Estampado delantero (23 cm): «Reverenza Collezione», texto en semialta | 622×192 | 19 KB |
| `detail-02-print-back` | Obra trasera (41 cm): Blake, «Ancient of Days», 1794 | 534×718 | 86 KB |
| `detail-03-label-streetwear-tag` | Marquilla «Stylish streetwear by MANIFESTO» (insumo de la ficha) | 800×480 | 122 KB |
| `detail-04-label-leather-patch` | Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha) | 800×533 | 100 KB |
| `detail-05-crop-neck-back` | Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha | 447×168 | 13 KB |

### Crucifixion (`crucifixion/`)

- Tipo: Camiseta oversize · Color base: Suiza · crudo (#d2d1c3) · Origen: Página 2 de la ficha
- Notas: La ficha escribe «Crusifixion»; la estampa dice «Crucifixion». La manga lleva MSTO.
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 943x1017 | ×1.36 | 1400×1500 | 821 KB | 76 KB |
| back | 978x1028 | ×1.32 | 1400×1500 | 681 KB | 115 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front` | Estampado delantero: obra con 1 9 3 3 y MANIFESTO | 692×818 | 39 KB |
| `detail-02-print-back` | Obra trasera (41 cm): Crucifixion, Francis Bacon, 1933 | 426×592 | 40 KB |
| `detail-03-label-streetwear-tag` | Marquilla «Stylish streetwear by MANIFESTO» (insumo de la ficha) | 800×480 | 122 KB |
| `detail-04-label-leather-patch` | Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha) | 800×533 | 100 KB |
| `detail-05-crop-neck-back` | Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha | 469×175 | 7 KB |
| `detail-06-crop-sleeve` | Recorte de la manga delantera: estampado MSTO (6 cm); el mockup lo corta en el borde de la imagen | 207×305 | 6 KB |

### Head of Christ (`head-of-christ/`)

- Tipo: Camiseta oversize · Color base: Suiza · negro · Origen: Página 3 de la ficha
- Notas: Dos estampados delanteros de 10 cm (pecho izq./der.) y MSTO en manga (6 cm).
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 1046x1111 | ×1.23 | 1400×1500 | 596 KB | 49 KB |
| back | 1042x1090 | ×1.24 | 1400×1500 | 700 KB | 100 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front-manifesto-1640` | Estampado delantero (10 cm): MANIFESTO 1640 | 238×136 | 4 KB |
| `detail-02-print-front-guido-reni` | Estampado delantero (10 cm): Guido Reni, Head of Christ Crowned with Thorns | 494×250 | 11 KB |
| `detail-03-print-back` | Obra trasera (41 cm): Guido Reni, 1640 | 620×784 | 59 KB |
| `detail-04-label-leather-patch` | Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha) | 800×533 | 100 KB |
| `detail-05-label-streetwear-tag` | Marquilla «Stylish streetwear by MANIFESTO» (insumo de la ficha) | 800×480 | 122 KB |
| `detail-06-crop-neck-back` | Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha | 500×185 | 9 KB |
| `detail-07-crop-sleeve` | Recorte de la manga delantera: estampado MSTO (6 cm); el mockup lo corta en el borde de la imagen | 230×333 | 5 KB |

### Saint Peter (`saint-peter/`)

- Tipo: Camiseta oversize · Color base: Suiza · negro · Origen: Página 4 de la ficha
- Notas: Tono sobre tono: la obra delantera es casi negra sobre negro; se aprecia mejor en fondo claro/luz de lado.
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 935x1031 | ×1.34 | 1400×1500 | 950 KB | 74 KB |
| back | 898x975 | ×1.42 | 1400×1500 | 983 KB | 80 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front-text` | Texto delantero «MANIFESTO Art dept.» | 814×258 | 10 KB |
| `detail-02-print-front-art` | Obra delantera (manos, de la pintura de Ribera), tono sobre tono | 1190×1241 | 189 KB |
| `detail-03-print-back-text` | Texto trasero «Penitent Saint Peter · Jusepe de Ribera · 1521-1652» | 1078×318 | 40 KB |
| `detail-04-label-leather-patch` | Aplique de cuero «MANIFESTO Art Dept.»; la ficha lo nombra «vainilla» pero la imagen es negra | 800×533 | 100 KB |
| `detail-05-crop-neck-back` | Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha | 431×166 | 8 KB |

### Madonna (`madonna/`)

- Tipo: Camiseta regular · Color base: Suiza · azul grisáceo · Origen: Página 5 de la ficha
- Notas: Lleva marquilla/parche crudo delantero en el bajo.
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 927x1050 | ×1.31 | 1400×1500 | 951 KB | 121 KB |
| back | 1002x1089 | ×1.27 | 1400×1500 | 743 KB | 128 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front` | Estampado delantero: MANIFESTO con figuras en espejo | 938×524 | 58 KB |
| `detail-02-print-back` | Obra trasera: Salvador Dalí, «La Madonna de Port Lligat», 1904-1989 | 1060×1331 | 200 KB |
| `detail-03-label-leather-patch` | Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha) | 800×534 | 86 KB |
| `detail-04-label-streetwear-tag` | Marquilla «Stylish streetwear by MANIFESTO» (insumo de la ficha) | 800×474 | 141 KB |
| `detail-05-crop-neck-back` | Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha | 481×185 | 14 KB |

### Pedrería (`pedreria/`)

- Tipo: Camiseta regular · Color base: Suiza · crudo · Origen: Página 6 de la ficha
- Notas: Estampados con pedrería (brillos); parche negro delantero en el bajo.
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 1161x1255 | ×1.1 | 1400×1500 | 869 KB | 63 KB |
| back | 1081x1205 | ×1.15 | 1400×1500 | 722 KB | 75 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front` | Estampado delantero: MNF/STO en pedrería, Streetwear Art Dept. | 494×450 | 38 KB |
| `detail-02-print-back` | Estampado trasero: MNF/STO en pedrería, Streetwear Art Dept. | 1016×1010 | 86 KB |
| `detail-03-label-streetwear-tag` | Marquilla «Stylish streetwear by MANIFESTO» (insumo de la ficha) | 800×480 | 122 KB |
| `detail-04-label-leather-patch` | Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha) | 800×533 | 100 KB |
| `detail-05-crop-neck-back` | Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha | 519×205 | 7 KB |

### Cortes (`cortes/`)

- Tipo: Camiseta oversize · Color base: Guadua · taupe · Origen: Página 7 de la ficha
- Notas: Tela con paneles/costuras visibles; mockup ancho (proporción apaisada).
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 1561x1204 | ×0.83 (reducida) | 1400×1500 | 794 KB | 138 KB |
| back | 1561x1178 | ×0.83 (reducida) | 1400×1500 | 781 KB | 216 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-print-front` | Texto delantero «MANIFESTO Art dept.» | 554×176 | 8 KB |
| `detail-02-print-back` | Texto trasero «REVERENZA · MSTO SINCE 2021» | 1008×278 | 22 KB |
| `detail-03-label-leather-patch` | Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha) | 800×534 | 86 KB |

### Mesh negra femenina (`mesh-negra/`)

- Tipo: Mesh femenina (manga larga, corta en cintura) · Color base: Padua · negro · Origen: Página 8 de la ficha
- Notas: Prenda negra lisa; el texto MANIFESTO delantero (12 cm) es diminuto.
- Vistas: frente y espalda (ambas presentes en la ficha).

| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |
|---|---|---|---|---|---|
| front | 847x1051 | ×1.31 | 1400×1500 | 457 KB | 52 KB |
| back | 639x765 | ×1.5 (tope) | 1400×1500 | 359 KB | 44 KB |

| Detalle | Descripción | Tamaño | WebP |
|---|---|---|---|
| `detail-01-label-rubber-patch` | Rubber en goma negro «MANIFESTO» (insumo de la ficha) | 800×533 | 41 KB |

## Limitaciones (importante)

- **Resolución:** los mockups tienen ~900–1200 px de alto por prenda; se amplían ×1,1–1,5 para llenar el lienzo (más nitidez percibida, no más detalle real). Los más pobres: **Mesh negra, vista posterior** (origen 639×765, ampliada ×1,5, la más blanda) y **Saint Peter/Madonna/Blake espalda** (~×1,3–1,4). **Cortes** ocupa el lienzo a ×0,83 (reducida).
- **Estampas pequeñas o sin ficha propia:** los detalles de `print-*` miden entre ~130 y ~1000 px por lado menor; no admiten primeros planos grandes sin perder calidad. Los recortes (`crop-*`) son del mockup (~170–600 px de lado menor).
- **Manga MSTO:** el mockup corta la manga derecha en el borde de la imagen (se lee «MS»); no hay versión completa en la ficha. En Blake Ancient la ficha indica MSTO 6 cm pero el mockup no lo muestra (no se generó recorte). En Mesh/Cortes/Pedrería/Saint Peter/Madonna no hay estampado de manga.
- **Detalles que la ficha solo trae como vector/texto** (instrucciones de lavado, marquilla principal «MANIFESTO Premium Cotton», MSTO rojo de manga, muestra de color): no son imágenes incrustadas y no se extrajeron. Se podrían rasterizar de la página si se necesitan.
- **Parches de las miniaturas** (cuello/pecho dibujados a ~50 px en la ficha): omitidos por ser duplicados diminutos de los insumos grandes.
- **Saint Peter:** la ficha nombra el aplique como «vainilla» pero la imagen es de cuero negro; se conserva la imagen y se anota la discrepancia.
- **Tono sobre tono:** Saint Peter y Blake (prendas oscuras) quedan casi invisibles sobre fondos oscuros; usar luz/fondo cálido o claro detrás. Las prendas claras (Crucifixion, Pedrería, Cortes) funcionan bien sobre el fondo oscuro de la landing.
- El mockup de la ficha es una pieza de presentación: no garantiza el color exacto del tejido (colores base en `garments.ts` y `docs/reverenza-fichas.md`).
- **Derechos:** las obras (Blake, Bacon, Guido Reni, Dalí, Ribera) siguen pendientes de permiso (ver `docs/recursos-y-permisos.md`).

## Recomendaciones para la landing

- Los WebP (≈5,7 MB en total) son los publicables. Los PNG (≈39 MB) viven en `assets-src/reverenza/` y no entran en `out/` (verificado).
- `front.webp`/`back.webp` comparten encuadre: sirven tal cual para el giro frente→espalda sin saltos. Si se prefiere el recorte ajustado (como hoy `public/reverenza/*-front.webp`), usar `*-trim.webp` (cuidado: las coordenadas de señalizaciones en `garments.ts` son porcentajes del recorte antiguo).
- `detail-*-print-*` son el contenido ideal de la «lámina de detalle» y de los fondos de sellada; `label-*` y `crop-neck-back` para pies de lámina y la lista de ficha técnica.
- **V2.3:** Blake Ancient y Crucifixion ya usan `front-trim/back-trim` y detalles del lote (ver `garments.ts`: `assetViews`, `plate.details`). El resto de prendas sigue con `public/reverenza/*.webp` (sin modificar).
- Regenerar: `npm i --no-save mupdf && node scripts/reverenza/build-assets.mjs && node scripts/reverenza/make-doc.mjs` (~2–3 min por la compresión PNG).

## Resumen

- 8 prendas · 138 archivos de imagen (PNG + WebP) + inventario (`assets-manifest.json`, interno).
- Scripts: `scripts/reverenza/{lib,garments,build-assets,make-doc}.mjs` (`garments.mjs` mapea página/imagen → vista/detalle; ahí se ajusta cualquier asignación).
