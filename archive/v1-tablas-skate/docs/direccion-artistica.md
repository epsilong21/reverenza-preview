# Dirección artística (APROBADA con ajustes — ver CLAUDE.md §12)

**Concepto: "Sala de exposición con llaves".** Exposición digital donde cada tabla es una sala; unas están abiertas, otras esperan su llave (fecha).

## Base
Fondo hueso/papel, tipografía monumental, composición asimétrica, espacio negativo. Cada sala cambia de tema (variables CSS): claro/oscuro alternado.

## Recorrido
1. **Hero:** wordmark MNFSTO — ART DEPT enorme, recortado por el viewport; tablas como siluetas/fragmentos en distintas profundidades; "DROP 01 · 4 PIEZAS"; invitación a bajar. Sin layout título-izq/botón-der.
2. **El Drop:** frases cortas, cambios de escala, contador "n/4 reveladas".
3. **Salas:** Bacon (crema, máscaras fragmentadas, lento) · Medusa (negro, rostro y rojo por capas) · Basquiat (irregular, escalas, texturas; solo assets provistos) · Blake (oscuro, luz cálida, tipografía antigua).
4. **Bloqueados:** silueta + máscara + nº + "PRÓXIMA REVELACIÓN" + HH:MM:SS.
5. **Colección completa:** se adapta al nº de piezas reveladas.
6. **Cierre:** wordmark editorial + espacio vacío para enlaces futuros.

## Movimiento
Scroll nativo, sin scroll-jacking. CSS scroll-driven + IntersectionObserver; librería solo si se justifica. Reduced-motion: sin parallax/scrub.

## Móvil
Composiciones propias (no reducción de escritorio), conservando revelaciones, contadores y transiciones principales.

## Por decidir
Fuentes, paleta exacta por sala, ventana de cuenta regresiva visible (48 h propuesto), Motion/GSAP vs solo CSS.

## Implementado en la primera versión
- **Hero:** "ART DEPT" espaciado sobre un wordmark MNFSTO a ancho completo (Bodoni Moda); las 4 tablas en collage rotado, alternando lados, que sangran fuera del viewport (recorte local con `overflow: clip`) y derivan en horizontal con el scroll. Medusa muestra su imagen; las demás, siluetas con su número de pieza. Entrada: letras que suben bajo máscara y tablas que deslizan (CSS, sin JS).
- **El drop:** tres frases a gran escala (la 2.ª se calcula: "Una está a la vista"), y 4 casillas con estado vivo (revelada / "7 d 19 h" / "43 h" / próximamente).
- **Sala de Medusa:** escenario sticky de 280svh. El scroll abre una rendija horizontal (obturador) hasta mostrar la tabla con zoom-out, sube el título letra a letra y aparece el pie. En móvil la tabla se muestra **vertical** (rotada 90°, como en pared) para que sea grande. Bloqueada: silueta + "PRÓXIMA REVELACIÓN" + contador; al llegar la fecha con la página abierta: telón + destello y desplazamiento suave de apertura.
- **Próximas revelaciones:** piezas alternadas con contador; la de <48 h gana tamaño (HH:MM:SS, punto que pulsa).
- Movimiento reducido: sin entradas ni scrub; todo en su estado final.

## Por decidir / revisar con el propietario
Altura y ritmo de la sala, tratamiento del borde claro de los recortes de prototipo, copy provisional ("Rojo sobre negro. El grito, congelado."), fuentes definitivas.
