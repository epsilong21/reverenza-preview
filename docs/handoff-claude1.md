# REVERENZA V3 — Handoff para Claude 1

**Fecha:** 22-nov-2026  
**Rama activa:** `feature/reverenza-v3`  
**Base:** `1e26de3` (en `feature/reverenza-garment-motion`)  
**Commits V3:** 10 (ccc0299 → e15e844)  
**Estado:** Técnicamente estable. QA completa. Sin bugs abiertos.

---

## 1. Estado arquitectónico V3

### Qué cambió en V3 (vs. base 1e26de3)

| Corrección | Archivo(s) | Descripción |
|---|---|---|
| C1: Patinetas sin fondo negro | `ComplementsStrip.module.css` | Quitado `background` de `.deck` |
| C2: Aplique de cuero | `garments.ts`, `GarmentSheet.tsx`, `.module.css` | Campo `aplique?: GarmentImage` + render condicional |
| C3: Diagramación fichas | `GarmentSheet.tsx`, `.module.css` | Layout editorial (Saint Peter reference) |
| C4: Tanktop placeholder | `garments.ts`, `GarmentPending.tsx`, `GarmentRoom.tsx`, `Collection.tsx`, `Hero.tsx` | Prenda 09 con `imagesPending: true` |
| C5: ART DEPT logo | `Nav.module.css` | ART DEPT debajo de MNFSTO |
| C6: Opening click-nav | `Opening.tsx`, `Opening.module.css`, `ReverenzaFlow.tsx`, `ReverenzaFlow.module.css` | Reemplaza EditionsStudy scroll-scrub |

### QA V3 (22-nov-2026)

| Test | Resultado |
|---|---|
| TypeScript strict | ✅ |
| ESLint (0 warnings) | ✅ |
| Reveal tests | ✅ |
| Build (presentation) | ✅ |
| Build (scheduled) | ✅ |
| Responsive 320–2560px (11 viewports) | ✅ 11/11 |
| `prefers-reduced-motion` | ✅ |
| Chromium | ✅ |
| Firefox | ✅ |
| WebKit automático | ✅ (bug SVG `calc()` corregido) |

**Nota:** WebKit automático ≠ Safari real en iPhone. No se puede afirmar Safari móvil real sin dispositivo físico.

---

## 2. Componentes principales

```
src/
├── app/
│   ├── layout.tsx                  — meta description (nueve prendas)
│   └── page.tsx                    — entry point, usa ReverenzaLanding
│
├── components/
│   ├── Opening.tsx ★               — apertura click-nav (3 actos), V3 nuevo
│   ├── Opening.module.css ★
│   ├── Hero.tsx                    — hero con lámina Blake + índice I–IX
│   ├── Collection.tsx              — intro catálogo, índice vivo
│   ├── GarmentRoom.tsx             — selector: GarmentPending | Plate | RevealedRoom | SealedRoom
│   ├── GarmentSheet.tsx            — ficha técnica revelada
│   ├── GarmentPending.tsx ★        — placeholder para prendas sin imágenes
│   ├── Plate.tsx                   — lámina V2 (Blake, Head of Christ)
│   ├── PlateFrame.tsx              — marco SVG (bug WebKit corregido)
│   ├── RevealedRoom.tsx            — sala V1 revelada
│   ├── SealedRoom.tsx              — sala V1 sellada con contador
│   ├── Agenda.tsx                  — agenda de desbloqueos (modo scheduled)
│   ├── Installation.tsx            — sección tablas de skate
│   ├── Nav.tsx / Nav.module.css    — nav con ART DEPT bajo MNFSTO
│   ├── ComplementsStrip.tsx        — tira de complementos (sin fondo negro)
│   └── motion-lab/
│       └── flow/
│           ├── ReverenzaFlow.tsx ★ — compositor apertura: Opening + Threshold
│           └── Threshold.tsx       — puente visual sky→catálogo (dinámico, usa garments.map)
│
├── data/
│   ├── garments.ts                 — 9 prendas (1–8 original + tanktop-negro)
│   └── complements.ts              — 4 tablas
│
├── lib/
│   ├── reveal.ts                   — lógica de revelación (pure, testeable)
│   ├── clock.ts                    — reloj compartido (1 intervalo)
│   ├── useReveal.ts                — hook por prenda
│   ├── mode.ts                     — IS_PRESENTATION flag
│   └── gsap.ts                     — loader lazy de GSAP
│
└── scripts/
    ├── qa-responsive.cjs           ★ — 10 viewports + reduced-motion
    └── qa-browsers.cjs             ★ — Chromium/Firefox/WebKit
```

`★` = archivo creado o fuertemente modificado en V3.

---

## 3. Diagrama de dependencias relevantes

```
page.tsx
  └── ReverenzaLanding
        ├── FlowNav                   (tone switcher, escucha scroll)
        ├── ReverenzaFlow ★
        │     ├── Opening ★           (assets: /editions-study/, /reverenza/assets/)
        │     └── Threshold           (lee garments.length → dinámico)
        ├── Collection                (lee garments, estado reveal por prenda)
        ├── GarmentRoom × 9          (por garments[])
        │     ├── → GarmentPending    si imagesPending === true (tanktop)
        │     ├── → Plate             si presentation.plate (blake, head-of-christ)
        │     ├── → RevealedRoom      si state === 'revealed'
        │     └── → SealedRoom        si state !== 'revealed'
        ├── CrucifixionEntry          (tras garment crucifixion)
        ├── HeadOfChristEntry         (tras garment head-of-christ)
        ├── [IS_PRESENTATION]
        │     ├── ComplementsStrip    (tablas, sin fondo negro)
        │     └── CollectionInfo
        └── [!IS_PRESENTATION]
              └── Agenda
```

---

## 4. Distribución de trabajo

### Claude 1 — Dirección artística, hero, coreografía visual

**Puede modificar libremente:**
- `src/components/Opening.tsx` y `Opening.module.css`
- `src/components/Hero.tsx` y `Hero.module.css`
- `src/components/Plate.tsx` y `Plate.module.css`
- `src/components/PlateFrame.tsx`
- `src/components/motion-lab/flow/Threshold.tsx` y `.module.css`
- `src/components/motion-lab/flow/ReverenzaFlow.tsx` y `.module.css`
- `src/components/RevealedRoom.tsx` y `RevealedRoom.module.css`
- `src/components/SealedRoom.tsx` y `SealedRoom.module.css`
- `src/components/Countdown.tsx`
- `docs/` (cualquier doc de dirección artística)

**NO tocar (reservado Claude 2 / datos):**
- `src/data/garments.ts` — fuente de verdad de las 9 prendas
- `src/data/complements.ts`
- `src/lib/reveal.ts`, `clock.ts`, `useReveal.ts`, `mode.ts`
- `src/components/GarmentPending.tsx`
- `src/components/GarmentRoom.tsx`
- `src/components/GarmentSheet.tsx`
- `src/components/Collection.tsx`
- `src/components/Agenda.tsx`
- `src/components/ComplementsStrip.tsx`

### Claude 2 — Catálogo, fichas, datos, QA

**Puede modificar:**
- `src/data/garments.ts` (cuando lleguen recursos de la marca)
- `src/components/GarmentSheet.tsx` y `.module.css`
- `src/components/GarmentPending.tsx` y `.module.css`
- `src/components/GarmentRoom.tsx`
- `src/components/Collection.tsx` y `.module.css`
- `src/components/Agenda.tsx`
- `src/components/ComplementsStrip.tsx` y `.module.css`
- `scripts/qa-*.cjs` y `scripts/extract-*.mjs`
- `docs/`

---

## 5. Dependencias cruzadas — riesgos de integración

| Dependencia | Archivo A (Claude 1) | Archivo B (Claude 2) | Riesgo |
|---|---|---|---|
| `garments[]` array | Opening.tsx (lee BLAKE, CRUCI) | garments.ts | Si Claude 2 cambia IDs de prendas, Opening se rompe |
| `revealAt` / estado `sealed` | Opening.tsx (sealed prop) | garments.ts | Si Claude 2 borra `revealAt`, Opening.tsx lanzará error |
| `views.front.src` | Plate.tsx, RevealedRoom.tsx | garments.ts | Tanktop tiene `views.front.src: ''` — si Claude 1 toca imágenes de Plate, verificar que tanktop sigue redirigido a GarmentPending |
| `presentation.plate` | Plate.tsx (renderizado) | garments.ts | Solo blake y head-of-christ tienen `plate`; Claude 2 puede añadir más; Claude 1 NO debe asumir que solo hay 2 |
| CSS custom props `--mo-*` | globals.css / cualquier componente | cualquier componente | Si Claude 1 redefine tokens de movimiento, puede romper `MotionEnter` / `GarmentSheet` |

**Protocolo de integración propuesto:**
1. Claude 1 trabaja en worktree separado: `git worktree add ../reverenza-claude1 feature/reverenza-v3`
2. Claude 2 sigue en `feature/reverenza-v3` (este directorio)
3. Punto de merge: rama `feature/reverenza-v3-merge` creada por el propietario
4. Antes de merge: Claude 1 y Claude 2 ejecutan `node scripts/qa-responsive.cjs` y `node scripts/qa-browsers.cjs` en sus respectivos worktrees

---

## 6. Defectos abiertos

| # | Defecto | Componente | Notas |
|---|---|---|---|
| D1 | Safari real (iPhone) no testeable | Todos | No hay dispositivo físico. WebKit automático pasa. |
| D2 | Tanktop: imágenes y ficha pendientes | garments.ts | Proveedor: marca. Llega con mockup, integrar en campo `views` y quitar `imagesPending` |
| D3 | Blake back ~380 KB sin AVIF | garments.ts assets | Cuando lleguen fotos reales, optimizar con `extract-reverenza.mjs` |
| D4 | Apliqué de cuero: imagen pendiente | garments.ts `.aplique` | Campo ya preparado; llega con mockup de marca |
| D5 | Fechas de revelación son DEMO | garments.ts | No cambiar sin aprobación del propietario |
| D6 | Head of Christ intensa (≤48h) hardcoded como demo | garments.ts | Fecha: 12-nov-2026 19:00Z — ya pasó en modo demo |

---

## 7. Recursos definitivos pendientes (de la marca)

- [ ] Fotos/renders finales: 9 prendas (frente, espalda, detalle)
- [ ] Mockup e imágenes del Tanktop Negro Femenino
- [ ] Mockup del aplique de cuero
- [ ] Ficha técnica completa del Tanktop
- [ ] Fechas definitivas de revelación
- [ ] Copy aprobado (secciones selladas, pies de lámina)
- [ ] Logo oficial en formato suelto
- [ ] Confirmación comercial de tablas de skate + REVERENZA
- [ ] Permisos de reproducción de las obras estampadas

---

## 8. Cómo iniciar el worktree para Claude 1

```bash
# Desde el directorio del propietario:
git -C "C:\Users\Usuario\Documents\Codes\LANDING MANIFESTO" worktree add ..\reverenza-claude1 feature/reverenza-v3

# Claude 1 trabaja en:
# C:\Users\Usuario\Documents\Codes\reverenza-claude1\
```

El worktree comparte el historial pero tiene su propio working tree y staging area. Claude 1 puede commitear en la misma rama sin que Claude 2 vea los cambios hasta un push/merge explícito.

---

## 9. URL de preview local

```bash
# Presentation mode (8+1 prendas reveladas):
npm run build && REVERENZA_MODE=presentation npx next build
node scripts/serve-out.mjs out 4100

# Scheduled mode (contadores reales):
npx next build
node scripts/serve-out.mjs out 4100

# QA:
node scripts/qa-responsive.cjs   # 10 viewports + reduced-motion
node scripts/qa-browsers.cjs     # Chromium / Firefox / WebKit
```

---

## 10. Tareas antes del 30-nov-2026

| Prioridad | Tarea | Owner |
|---|---|---|
| Alta | Recibir y preparar recursos del Tanktop | Marca → Claude 2 |
| Alta | Recibir y preparar aplique de cuero | Marca → Claude 2 |
| Media | Refinamiento visual del Opening en mobile | Claude 1 |
| Media | Extender láminas V2 a más prendas (si se aprueba dirección) | Claude 1 |
| Media | QA en Safari real + Firefox real | Propietario |
| Baja | SEO/OG/sitemap (hoy `noindex`) | Claude 2 |
| Baja | LCP/CLS/INP con Lighthouse | Claude 2 |
| Baja | Lector de pantalla real | Propietario |
| Pendiente decisión | Merge `feature/reverenza-v3` a `main` | Propietario |
