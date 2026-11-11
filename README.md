# LANDING MANIFESTO — REVERENZA

Landing editorial de la colección de ropa **REVERENZA** de **MNFSTO — ART DEPT** (8 prendas reveladas de forma escalonada). Proyecto independiente de MANIFESTO ART.

**Estado:** prototipo V2 "Láminas" (hero + Blake Ancient + revelación de Head of Christ) sobre la primera versión REVERENZA. Comparativas V1/V2 en `docs/capturas/`. Ver `CLAUDE.md` (contexto completo, estado y pendientes).

## Ejecutar
```powershell
npm install
npm run dev          # http://localhost:4100  (evitar 3000 y 4010; son de otros proyectos)
npm run build        # export estático en out/
npm run preview      # sirve out/ en 4100 con un servidor mínimo (poca memoria)
npm run typecheck
npm run lint
npm run test:reveal  # tests de la lógica de estados
```
Node ≥ 22.6 (probado con 24). Next.js 16, Tailwind v4, GSAP. Si `dev` y `preview` coinciden en el puerto, el segundo no podrá arrancar: usa uno u otro (o `node scripts/serve-out.mjs out 4101`).

## Probar los estados del contador (solo desarrollo)
Con `npm run dev` aparece un panel **DEV · estados** (abajo a la derecha) que fuerza por prenda: sin fecha, cuenta de 5 días, cuenta <48 h, cuenta de 8 s → revelado en vivo, y revelado. **No existe en el build de producción.** Las fechas reales (DEMO) están en `src/data/garments.ts`; el estado se calcula siempre desde la fecha absoluta, así que recargar no reinicia nada.

## Datos y recursos
- `src/data/garments.ts` — las 8 prendas (fuente: `references/FICHA TÉCNICA REVERENZA.pdf`; resumen en `docs/reverenza-fichas.md`).
- `public/reverenza/` — mockups del PDF (PROVISIONALES). Regenerar: `npm i --no-save mupdf && node scripts/extract-reverenza.mjs "<pdf>" && node scripts/make-silhouettes.mjs`.
- `public/prototype/` — tablas de skate (complementos, recortes provisionales; `scripts/crop-prototype.mjs`).
- `archive/v1-tablas-skate/` — primera iteración (landing de tablas), respaldo.

## Documentación
`CLAUDE.md` · `docs/direccion-artistica.md` · `docs/plan-implementacion.md` · `docs/reverenza-fichas.md` · `docs/recursos-y-permisos.md` · `docs/limitaciones-desbloqueo.md`.

Sin push ni despliegue sin autorización. Sin commits hasta que el propietario los pida.
