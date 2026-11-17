// Genera docs/assets-reverenza.md a partir de scripts/reverenza/assets-manifest.json (+ metadatos de prenda).
// Uso: node scripts/reverenza/make-doc.mjs
import fs from 'node:fs'

const m = JSON.parse(fs.readFileSync('scripts/reverenza/assets-manifest.json', 'utf8'))
const meta = {
  'blake-ancient': { type: 'Camiseta oversize', color: 'Candem · negro lavado', extra: 'Gris/negro desgastado; el estampado trasero es la obra de Blake con numerales rojos.' },
  crucifixion: { type: 'Camiseta oversize', color: 'Suiza · crudo (#d2d1c3)', extra: 'La ficha escribe «Crusifixion»; la estampa dice «Crucifixion». La manga lleva MSTO.' },
  'head-of-christ': { type: 'Camiseta oversize', color: 'Suiza · negro', extra: 'Dos estampados delanteros de 10 cm (pecho izq./der.) y MSTO en manga (6 cm).' },
  'saint-peter': { type: 'Camiseta oversize', color: 'Suiza · negro', extra: 'Tono sobre tono: la obra delantera es casi negra sobre negro; se aprecia mejor en fondo claro/luz de lado.' },
  madonna: { type: 'Camiseta regular', color: 'Suiza · azul grisáceo', extra: 'Lleva marquilla/parche crudo delantero en el bajo.' },
  pedreria: { type: 'Camiseta regular', color: 'Suiza · crudo', extra: 'Estampados con pedrería (brillos); parche negro delantero en el bajo.' },
  cortes: { type: 'Camiseta oversize', color: 'Guadua · taupe', extra: 'Tela con paneles/costuras visibles; mockup ancho (proporción apaisada).' },
  'mesh-negra': { type: 'Mesh femenina (manga larga, corta en cintura)', color: 'Padua · negro', extra: 'Prenda negra lisa; el texto MANIFESTO delantero (12 cm) es diminuto.' },
}

const rows = Object.entries(m.garments)
let md = `# Assets REVERENZA — lote desde la ficha técnica

Generado con \`scripts/reverenza/build-assets.mjs\` a partir de \`references/${m.source}\` (8 páginas, una por prenda).
Salida pública: \`public/reverenza/assets/<prenda>/*.webp\`. Inventario interno (no se publica): \`scripts/reverenza/assets-manifest.json\` (medidas, escala aplicada, origen en el PDF).
**PNG maestros:** \`assets-src/reverenza/<prenda>/*.png\` (local, **ignorado por Git y fuera de \`public/\`**, ≈39 MB). El script solo escribe PNG ahí y aborta si detecta algún PNG bajo \`public/\`, así que regenerar no los vuelve a meter en \`out/\`.
**Material provisional:** son mockups de la ficha, no fotografía final de producto. No se ha usado IA generativa ni se ha redibujado nada.

## Cómo se obtuvo

- El PDF guarda cada mockup como imagen RGB + **máscara suave** (alfa real). Se usa esa máscara como canal alfa: el fondo desaparece sin rellenos por color y los bordes conservan su antialiasing original. Los píxeles de color no se tocan.
- Se recorta al contenido (alfa > 12; las motas casi transparentes se ponen a 0) y se encuadra con \`contain\` en un lienzo uniforme de ${m.canvas.w}×${m.canvas.h} px (margen 4 %), cada vista por separado.
- Escalado Lanczos con tope ×1,5 (nunca se amplía más aunque quepa); donde el mockup ya era mayor que el lienzo se reduce.
- Detalles de la ficha (estampas, parches, marquillas): píxeles originales, **sin escalar**. Recortes del mockup: ídem.
- Frente y espalda no se «infirieron» del layout: son dos imágenes incrustadas distintas por página; se asignan por posición (izquierda = «Delantero», derecha = «Posterior») y se confirmó visualmente.

## Convención de archivos (por prenda)

| Archivo | Contenido |
|---|---|
| \`front.png/.webp\`, \`back.png/.webp\` | Vista en lienzo uniforme ${m.canvas.w}×${m.canvas.h}, fondo transparente. Intercambiables entre sí (mismo encuadre) |
| \`front-trim.*\`, \`back-trim.*\` | La misma vista recortada al contenido (sin margen), para componentes que dimensionan por proporción |
| \`detail-NN-print-*\` | Estampas reales de la ficha (delantera/trasera) |
| \`detail-NN-label-*\` | Parches y marquillas (insumos de la ficha) |
| \`detail-NN-crop-*\` | Recortes del propio mockup (cuello trasero, manga) |

PNG (en \`assets-src/\`) = máster sin pérdida a tamaño completo; WebP (en \`public/\`) = web (calidad 88 prendas / 92 detalles, alfa 90). Parches y marquillas (\`label-*\`) se publican acotados a 800 px de ancho (se muestran a ~250 px); el PNG conserva el original.

## Inventario por prenda
`

for (const [slug, g] of rows) {
  const t = meta[slug]
  md += `\n### ${g.name} (\`${slug}/\`)\n\n- Tipo: ${t.type} · Color base: ${t.color} · Origen: ${g.source}\n- Notas: ${t.extra}\n`
  md += `- Vistas: frente y espalda (ambas presentes en la ficha).\n\n| Vista | Origen (px) | Escala | Lienzo | PNG | WebP |\n|---|---|---|---|---|---|\n`
  for (const s of ['front', 'back']) {
    const v = g.views[s]
    md += `| ${s} | ${v.garmentSourcePx} | ×${v.scale}${v.scale < 1 ? ' (reducida)' : v.scale >= 1.5 ? ' (tope)' : ''} | ${v.w}×${v.h} | ${v.pngKB} KB | ${v.webpKB} KB |\n`
  }
  md += `\n| Detalle | Descripción | Tamaño | WebP |\n|---|---|---|---|\n`
  for (const d of g.details) md += `| \`${d.file}\` | ${d.note} | ${d.w}×${d.h} | ${d.webpKB} KB |\n`
}

const totals = rows.reduce((a, [, g]) => a + 8 + g.details.length * 2, 0)
md += `
## Limitaciones (importante)

- **Resolución:** los mockups tienen ~900–1200 px de alto por prenda; se amplían ×1,1–1,5 para llenar el lienzo (más nitidez percibida, no más detalle real). Los más pobres: **Mesh negra, vista posterior** (origen 639×765, ampliada ×1,5, la más blanda) y **Saint Peter/Madonna/Blake espalda** (~×1,3–1,4). **Cortes** ocupa el lienzo a ×0,83 (reducida).
- **Estampas pequeñas o sin ficha propia:** los detalles de \`print-*\` miden entre ~130 y ~1000 px por lado menor; no admiten primeros planos grandes sin perder calidad. Los recortes (\`crop-*\`) son del mockup (~170–600 px de lado menor).
- **Manga MSTO:** el mockup corta la manga derecha en el borde de la imagen (se lee «MS»); no hay versión completa en la ficha. En Blake Ancient la ficha indica MSTO 6 cm pero el mockup no lo muestra (no se generó recorte). En Mesh/Cortes/Pedrería/Saint Peter/Madonna no hay estampado de manga.
- **Detalles que la ficha solo trae como vector/texto** (instrucciones de lavado, marquilla principal «MANIFESTO Premium Cotton», MSTO rojo de manga, muestra de color): no son imágenes incrustadas y no se extrajeron. Se podrían rasterizar de la página si se necesitan.
- **Parches de las miniaturas** (cuello/pecho dibujados a ~50 px en la ficha): omitidos por ser duplicados diminutos de los insumos grandes.
- **Saint Peter:** la ficha nombra el aplique como «vainilla» pero la imagen es de cuero negro; se conserva la imagen y se anota la discrepancia.
- **Tono sobre tono:** Saint Peter y Blake (prendas oscuras) quedan casi invisibles sobre fondos oscuros; usar luz/fondo cálido o claro detrás. Las prendas claras (Crucifixion, Pedrería, Cortes) funcionan bien sobre el fondo oscuro de la landing.
- El mockup de la ficha es una pieza de presentación: no garantiza el color exacto del tejido (colores base en \`garments.ts\` y \`docs/reverenza-fichas.md\`).
- **Derechos:** las obras (Blake, Bacon, Guido Reni, Dalí, Ribera) siguen pendientes de permiso (ver \`docs/recursos-y-permisos.md\`).

## Recomendaciones para la landing

- Los WebP (≈5,7 MB en total) son los publicables. Los PNG (≈39 MB) viven en \`assets-src/reverenza/\` y no entran en \`out/\` (verificado).
- \`front.webp\`/\`back.webp\` comparten encuadre: sirven tal cual para el giro frente→espalda sin saltos. Si se prefiere el recorte ajustado (como hoy \`public/reverenza/*-front.webp\`), usar \`*-trim.webp\` (cuidado: las coordenadas de señalizaciones en \`garments.ts\` son porcentajes del recorte antiguo).
- \`detail-*-print-*\` son el contenido ideal de la «lámina de detalle» y de los fondos de sellada; \`label-*\` y \`crop-neck-back\` para pies de lámina y la lista de ficha técnica.
- **V2.3:** Blake Ancient y Crucifixion ya usan \`front-trim/back-trim\` y detalles del lote (ver \`garments.ts\`: \`assetViews\`, \`plate.details\`). El resto de prendas sigue con \`public/reverenza/*.webp\` (sin modificar).
- Regenerar: \`npm i --no-save mupdf && node scripts/reverenza/build-assets.mjs && node scripts/reverenza/make-doc.mjs\` (~2–3 min por la compresión PNG).

## Resumen

- ${rows.length} prendas · ${totals} archivos de imagen (PNG + WebP) + inventario (\`assets-manifest.json\`, interno).
- Scripts: \`scripts/reverenza/{lib,garments,build-assets,make-doc}.mjs\` (\`garments.mjs\` mapea página/imagen → vista/detalle; ahí se ajusta cualquier asignación).
`
fs.writeFileSync('docs/assets-reverenza.md', md)
console.log('ok', totals)
