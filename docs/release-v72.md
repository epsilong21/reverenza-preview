# V7.2 — Protección de lanzamientos

Corrige la exposición anticipada de las prendas no publicadas (V7.1 montaba las ocho en el cine con
imagen y nombre, aunque la fecha no hubiera llegado). Ruta: `/motion-lab/reverenza-v72/`.

## Dónde se decide

`src/lib/release.ts` — **autoridad única**, evaluada con el reloj del **build** (`REVERENZA_NOW`), no
con el del visitante. Produce ocho unidades: las publicadas con su ficha, las demás como hueco numerado
(`prenda-07`) sin nombre, imagen, tela, estampa ni tono. Cine, umbral y láminas consumen ese resultado.

`src/lib/releaseShapes.ts` — tipos y atmósfera del hueco, **sin datos**. Existe porque un componente
cliente que importe una constante de `release.ts` arrastra las ocho fichas al JS público.

## Por qué no basta con el cliente

Export estático: lo que está en los archivos está para quien escriba la URL, y ocultarlo en CSS o
comprobar la fecha al cargar no cambia eso. La protección es de **publicación**:

- `scripts/build-release.mjs` aparta toda ruta que no sea la de lanzamiento (su JS lleva el catálogo
  entero), compila en `scheduled` a una fecha de corte, **borra del export** los archivos de las piezas
  reservadas y escribe `release.json`.
- `scripts/verify-release.mjs` recorre todos los archivos y falla si aparece una cadena que pertenezca
  solo a una prenda reservada (id, nombre, ruta, texto de ficha, color de tema) o si queda su imagen.

## Desbloqueo en la fecha autorizada

No hay desbloqueo automático posible sin volver a publicar: los archivos de la pieza no están en el
servidor hasta entonces. **Esa es la limitación de la arquitectura estática.** El mecanismo es:

1. `node scripts/release-schedule.mjs --cron` da el próximo corte y su línea de cron.
2. En ese instante se ejecuta `build-release.mjs` y se publica la carpeta resultante.
3. La página abierta no inventa nada: cuando su cuenta llega a cero consulta `release.json`
   (`useReleaseWatch`) y solo recarga si la pieza ya figura publicada. Al recargar, representa el
   desbloqueo una vez (`sessionStorage`).

## Modo presentación

`REVERENZA_MODE=presentation` sigue revelando las ocho para revisión privada. No se publica.

## Comprobación

`node scripts/qa-v72-states.cjs` valida antes / durante / después sobre despliegues reales, incluido el
acceso directo a `/reverenza/assets/<prenda>/front-trim.webp`.
