# REVERENZA — datos extraídos de la ficha técnica

Fuente: `references/FICHA TÉCNICA REVERENZA.pdf` (8 páginas, una por prenda; existían dos copias idénticas —mismo SHA-256— en `Downloads`, no estaba en `references/` cuando se pidió; se copió, no se movió). Todo lo de esta tabla está en `src/data/garments.ts`.

## Resumen
| # | Título en el PDF | Nombre usado | Tela | Estampado delantero / trasero | Detalles de confección | Uds. planificadas |
|---|---|---|---|---|---|---|
| 1 | CAMISETA OVERSIZE BLAKE ANCIENT | Blake Ancient | Candem | Texto sólido en semialta, resto en plano / texto sólido en semialta, números y MNFSTO con textura, obra de tacto suave | Marquilla principal · aplique cuero negro trasero · marquilla delantera negra (parche) · instrucciones de lavado · costuras premium · suavizado · cimbra cuello a hombro | 110 |
| 2 | CAMISETA OVERSIZE CRUSIFIXIoN | Crucifixion | Suiza | Texto degradé en semialta, resto en plano / texto negro sólido en semialta, números en desgastado, obra en plano | Igual que #1 | 120 |
| 3 | CAMISETA OVERSIZE HEAD OF CHRIST | Head of Christ | Suiza | Texto sólido en semialta, resto en plano / texto sólido en semialta, texto desgastado, obra en plano | Igual que #1 | 120 |
| 4 | CAMISETA OVERSIZE SAINT PETER | Saint Peter | Suiza | Texto sólido en semialta, resto en plano / texto sólido en semialta (con efecto) | Marquilla principal · aplique cuero · instrucciones · costuras premium · suavizado · cimbra | 110 |
| 5 | CAMISETA REGULAR MADONNA | Madonna | Suiza | Texto blanco en semialta, obra de tacto suave / texto en semialta, obra de tacto suave | Marquilla principal · aplique cuero vainilla · marquilla delantera vainilla (parche) · instrucciones · costuras premium · suavizado · cimbra | 110 |
| 6 | CAMISETA REGULAR PEDRERIA | Pedrería | Suiza | Texto negro sólido en semialta, texto desgastado en plano / texto negro sólido en semialta, texto desgastado con pedrería negra | Marquilla principal · aplique cuero negro · marquilla delantera negra (parche) · instrucciones · costuras premium · siliconado (suavizado) · cimbra | 110 |
| 7 | camiseta oversize cortes | Cortes | Guadua | Texto gris en semialta (delantero y trasero) | Marquilla principal · aplique cuero vainilla · instrucciones · costuras premium · suavizado | 110 |
| 8 | mesh negra femenina | Mesh negra | Padua | Texto sólido en semialta (delantero) | Marquilla principal · rubber en goma · instrucciones · costuras premium | 110 |

Todas: estampado en manga "MSTO" (6 cm) salvo #7 y #8; hecho en Colombia; reparto de tallas planificado XS–XL en cada ficha (no publicado). Total planificado: 900 uds. (**producción, no stock**).

## Colores de tela (muestreados de los mockups; no son códigos de la ficha)
Blake `#242625` · Crucifixion `#d2d1c3` · Head of Christ `#010206` · Saint Peter `#14181b` · Madonna `#728189` · Pedrería `#d9d1be` · Cortes `#c7c2bb` · Mesh `#000000`.

## Variantes ortográficas (conservadas en `sheetName`)
- "CRUSIFIXIoN" (título de la ficha, con "o" minúscula final) frente a "CRUCIFIXION" (texto de la estampa y brief) → se muestra **Crucifixion**.
- "PEDRERIA" sin tilde → se muestra **Pedrería**.
- Mayúsculas/minúsculas inconsistentes en #3, #7, #8 → normalizadas en pantalla.
- Typos de la ficha: "Marquilla delanter negra", "negr.a", "maquina".

## Discrepancias a confirmar con la marca
- **Saint Peter:** "Aplique en cuero negro trasero" (lista de detalles) vs. "Aplique en cuero trasero vainilla" (pie del insumo).
- **Precio:** solo Blake Ancient lo indica ("Precio *Unidad: $90.000 IVA INCLUÍDO"; sin moneda explícita). No se publica.
- **Composición:** la etiqueta de cuidado dice "algodón / cotton 100%" en las 8 fichas, incluida la mesh (tela Padua); no se muestra composición hasta confirmarla.
- **Autoría de obras:** las estampas citan obras (Blake "Ancient of Days" 1794, Bacon "Crucifixion" 1933, Dalí "Madonna of Port Lligat", etc.). Permisos de reproducción: ver `recursos-y-permisos.md`.

## Mockups extraídos
`public/reverenza/<slug>-front|back.webp` (fondo blanco eliminado por relleno desde bordes; ~850–1560 px), `-silhouette.webp` (solo forma, para prendas ocultas) y `-art.webp` (obra de la estampa, aún sin usar). **No son fotografía final.** Regenerar: `npm i --no-save mupdf && node scripts/extract-reverenza.mjs <pdf> && node scripts/make-silhouettes.mjs`.
