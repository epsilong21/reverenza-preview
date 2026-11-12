# Checkpoint REVERENZA V2.5

- **Versión:** V2.5 (motion direction del hero y la introducción).
- **Estado:** prototipo navegable, **pendiente de aprobación artística**. No es producto final ni está desplegado.
- **Referencia:** tag anotado `checkpoint/reverenza-v2.5` (apunta al commit del checkpoint; el hash definitivo se obtiene con `git rev-parse checkpoint/reverenza-v2.5^{commit}`). Rama `main`, HEAD en el momento del tag.
- **Repositorio:** GitHub privado `landing-manifesto-reverenza`.

## Versiones incluidas
V2.2.1 (Crucifixion corregida) · V2.3 (lote de assets del PDF; Blake y Crucifixion con detalles) · V2.4 (instalación «Objetos de culto», 4 tablas; `Installation`) · V2.5 (hero por planos con luz ambiental; introducción con ventanas por prenda).

El puente Blake→Crucifixion de V2.4 fue **rechazado y retirado**: no se monta ni existe en `src/`. No reintroducir.

## Solo en local (no están en Git)
- `references/FICHA TÉCNICA REVERENZA.pdf` (~54 MB, fuente de las 8 prendas).
- `assets-src/` (PNG maestros de REVERENZA y respaldos `backup-pre-v2.4/`, `backup-pre-v2.5/`, `rejected-bridge/`).
- `docs/capturas/` (capturas y tiras de QA).
- `.claude/`, `node_modules/`, `.next/`, `out/`.

## Para reconstruir los assets desde cero
Hace falta el PDF de la ficha y `npm i --no-save mupdf`; luego `scripts/extract-reverenza.mjs` y `scripts/reverenza/*` (ver `docs/assets-reverenza.md`). Los WebP optimizados ya están en `public/reverenza/` y `public/prototype/`, por lo que el sitio compila sin el PDF. Las tablas parten de `references/tablas-manifesto-referencia.png` (versionado) con `scripts/crop-prototype.mjs`.

## Pendientes
- Diseño: aprobación de V2.5 (movimiento no verificado en tiempo real, solo tiras de estados; peso visual de las ventanas selladas en escritorio); extender `plate` al resto de prendas; fotografía/renders finales.
- QA: Lighthouse/DevTools, lector de pantalla, Safari/Firefox, dispositivos reales, 430 px.
- Contenido: fechas oficiales (las actuales son DEMO), permisos de las obras, relación comercial de las tablas.
