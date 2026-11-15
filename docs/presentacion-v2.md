# Presentación V2 — landing completa con las ocho prendas reveladas

Rama `feature/reverenza-presentation-all8` (parte de `4c6216f`, respaldado en el remoto privado). Sin merge a `main`.

## Modo de visualización (centralizado)
`REVERENZA_MODE=presentation|scheduled` se fija **en el build** (`next.config.ts` → `NEXT_PUBLIC_REVERENZA_MODE`; `src/lib/mode.ts`).
- `presentation`: `useReveal/useAllReveals` devuelven siempre `revealed` (`resolveRevealInMode` en `src/lib/reveal.ts`). El HTML exportado ya trae las ocho prendas reveladas; sin contadores, sin salas selladas, sin Agenda.
- `scheduled` (por defecto): comportamiento original por fechas. `reveal.ts`, `clock.ts` y las fechas DEMO no se tocaron; no se simulan fechas futuras.
- Pruebas: `npm run test:reveal` (lógica de ambos modos) y `npm run test:presentation [carpeta] [basePath]` (HTML exportado: 8 `data-state="revealed"`, sin `<time>`, sin textos de revelaciones, rutas con basePath y archivos existentes, sin PDF/maestros).
- Build: `npm run build:presentation` (→ `out/`) y `npm run build:pages` (→ `.next-pages/`, basePath `/reverenza-preview`; ejecuta el test).

## Composición (`src/components/ReverenzaLanding.tsx`)
`/` (modo presentación) y `/motion-lab/reverenza-flow` comparten la composición: apertura pictórica + umbral (sin cambios) → `Collection` (titular «Ocho prendas. Una colección.», catálogo 4×2 / 2 columnas en móvil con el frente completo de cada prenda) → 8 prendas → `ComplementsStrip` → `CollectionInfo` → `PresentationCredits` → `Footer`.
- Blake Ancient, Crucifixion y Head of Christ: láminas existentes (`Plate`); Crucifixion y Head of Christ conservan su acceso a la experiencia, y su «volver» regresa a la lámina de la prenda.
- Saint Peter, Madonna, Pedrería, Cortes, Mesh negra: `GarmentSheet` (ficha editorial sencilla: frente/espalda, corte, tela, estampado, detalles de confección, imágenes de la ficha con carga diferida).
- `RoomNav`: anterior · catálogo · siguiente al pie de cada prenda.
- `FlowAnchor`: además de cargar con `#ancla`, los clics en `#prenda-*` aterrizan en el punto «asentado» de las láminas (corrige el hallazgo 1 de la auditoría V1.7: Blake aterrizaba en un marco vacío).

## Correcciones de datos y rutas
- Las cinco prendas sin lámina pasan a los recortes de mayor resolución del lote V2.3 (`assets/<prenda>/*-trim.webp`).
- `src/lib/publicPath.ts` (`withBase`): antepone el `basePath` a las rutas de `public/` que salen de `garments.ts`/`complements.ts`. Antes, con `/reverenza-preview`, las imágenes de catálogo, láminas y tablas daban 404.
- Datos verificados contra `references/FICHA TÉCNICA REVERENZA.pdf` (orden y nombres de las 8 fichas, tela, estampado, detalles). Sin precios, tallas, composición, fechas ni disponibilidad.

## Por confirmar (visible en la página, sección «Sobre la colección»)
Composición, tallas, precios, disponibilidad y lanzamiento; fotografía final; derechos de las obras estampadas; relación comercial de las tablas; color del aplique de cuero de Saint Peter (ficha: negro en detalles, vainilla en insumos).

## Límites
Las 8 prendas viajan en el payload RSC del HTML (incluido el campo `teaser`, que no se muestra). La vista previa es pública: `noindex` no la protege.
