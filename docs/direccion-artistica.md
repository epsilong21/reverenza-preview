# Dirección artística — REVERENZA

**Concepto:** *REVERENZA — una campaña editorial de arte y moda.* La palabra REVERENZA es la protagonista; las prendas, reales, son el producto. Texto de campaña = **propuesta editorial provisional**, no manifiesto oficial de la marca (no se afirma ningún significado de la palabra).

## Principios
Campaña de moda contemporánea de alta gama (no museo, no tienda genérica). Hueso + negro profundo + acentos cálidos; secciones claras/oscuras alternas; cada prenda cambia la atmósfera de su sala según su color y su obra. Tipografía protagonista (Bodoni Moda; provisional). Movimiento con función: abrir, revelar, cruzar frente→espalda. Scroll nativo.

## Recorrido (implementado)
1. **Hero:** "REVERENZA" a ancho completo y, bajo él, una cinta con las 8 prendas dentro de un escenario sticky (230svh): al hacer scroll la cinta recorre todo su ancho. Reveladas = mockup; selladas = silueta de forma. Entrada: letras que suben bajo máscara, prendas que se elevan.
2. **La colección:** "REVERENZA / Ocho prendas. / *n* están a la vista. / El resto llega con fecha." (el 3.er verso se calcula con el estado vivo) + índice de 8 prendas enlazado a sus salas.
3. **Ocho salas** (una arquitectura, variaciones por datos):
   - *Revelada* (260svh, escenario sticky): un efecto de apertura según la prenda (`aperture` obturador, `curtain` telón vertical, `iris`, `diagonal`), zoom-out, título por letras detrás de la prenda, y a ~66 % del recorrido cruce a la **vista posterior**; botón "Ver espalda/frente" para teclado y táctil; ficha técnica en `<details>`. Layouts: `center`, `left`, `right` (en móvil siempre apilado).
   - *Sellada*: silueta (máscara CSS de la forma) con línea de escaneo, "Prenda NN", "Próxima revelación", contador independiente (días·horas·min, o HH:MM:SS si ≤ 48 h con animación más rápida) o "Fecha por confirmar".
4. **Próximos lanzamientos:** la siguiente cuenta regresiva en grande + resto ordenado por fecha.
5. **Complementos · MNFSTO — ART DEPT:** las 4 tablas de skate, sección secundaria.
6. **Cierre:** "REVERENZA" monumental sobre negro + espacio para enlaces futuros (vacío).

## Tabla de variaciones (en `garments.ts`)
| Prenda | Layout | Efecto | Atmósfera (bg / acento) |
|---|---|---|---|
| Blake Ancient | center | aperture | arena dorada / ocre |
| Crucifixion | right | curtain | marrón oscuro / óxido |
| Head of Christ | left | iris | gris cálido / rojo |
| Saint Peter | center | diagonal | gris frío / grafito |
| Madonna | right | iris | azul noche / oro |
| Pedrería | left | curtain | negro / plata |
| Cortes | center | aperture | taupe oscuro / arena |
| Mesh negra | right | diagonal | hueso / negro |

## Movimiento reducido y sin JS
Sin scrub ni entradas; las salas muestran su estado final; la cinta del hero se vuelve un carrusel nativo desplazable y confinado. Sin JS el contenido es visible (las animaciones de entrada se declaran bajo `@media (scripting: enabled)`).

## Por decidir / revisar con el propietario
Ritmo y longitud de las salas; copy provisional; fuentes definitivas; si las tablas conviven con REVERENZA; tratamiento de la "obra" de cada estampa (`*-art.webp` extraídos, sin usar); fotografía final; paleta por sala.

---

# V2 — "Láminas" (prototipo acotado, 11-nov-2026)

## Referencia: qué se pudo observar
Shopify Editions Winter 2026, en Edge headless (1440 y 390): la primera pantalla es **una sola cosa** sobre campo negro (un marco rectangular de línea fina y un título pequeño) que se construye por capas con el scroll: marco → líneas de perspectiva → retícula áurea. El tipo es pequeño y sans (PP Neue Montreal); el espacio y la línea hacen el trabajo; hay 13 vídeos y ~15 elementos sticky; al final el tema vira a claro. **Limitación:** la intro es una capa fija que en headless nunca se retira, así que no pude ver el movimiento de las secciones interiores; no se inventó nada sobre ellas. Principios extraídos: un protagonista por pantalla, restricción (una línea, un acento), construcción progresiva ligada al scroll, la escala tipográfica como material, el cambio de tema como acontecimiento.

## Auditoría de V1: los cinco problemas de mayor impacto
1. **El hero era un catálogo, no una campaña.** REVERENZA grande y, debajo, ocho tarjetas iguales en una cinta; nada dominaba, ni imagen ni profundidad; el campo hueso uniforme apagaba las prendas oscuras.
2. **Las prendas flotaban centradas, siempre igual.** Mockup + halo + título encima + línea de datos debajo; las dos salas reveladas solo se diferenciaban por el lado. La espalda (la estampa, el mayor activo gráfico) llegaba por fundido, sin sensación de dar la vuelta a la prenda.
3. **Seis selladas idénticas.** Silueta gris + número + contador, sin rastro del carácter de cada prenda; medio recorrido de la página repetía la misma pantalla.
4. **El contador y el desbloqueo eran un estado condicional.** Telón negro + destello genéricos; la cuenta no formaba parte de la dirección artística.
5. **Nada aprovechaba los detalles reales de la ficha** (parches, apliques, manga, texturas) ni la obra de la estampa: la información secundaria era una lista.

## Concepto V2: Láminas
REVERENZA como **carpeta de láminas numeradas (I–VIII)**. Cada prenda es una lámina técnico-editorial: marco de línea fina que se dibuja, numeral romano fantasma, nombre en Bodoni itálica, pie tomado de lo que dice la propia estampa ("Blake · Ancient of Days · 1794") y los **detalles reales de la ficha señalados** sobre la prenda con puntos numerados y líneas guía hacia los márgenes (en móvil, leyenda numerada bajo la imagen). El material se trata con honestidad: mockups a un tamaño que no los degrada; nada de desenfoques para disimular resolución.

- **Hero:** campo negro con luz cálida; REVERENZA a ancho completo y, debajo, UNA prenda monumental (Blake, espalda: la estampa dorada sobre negro) dentro de un marco que se dibuja. Con el scroll (escenario sticky, 240svh) la prenda avanza y crece, las letras se separan y se atenúan, y aparece el índice de ocho láminas (I–VIII, con nombre si está revelada) que conduce a la colección. Móvil: la lámina sangra más allá de los márgenes para que la prenda domine.
- **Lámina revelada (Blake Ancient, I; 300svh):** 0–14 % el marco se dibuja, el numeral y la prenda emergen, el título sube letra a letra; 15–33 % señalizaciones delanteras; 37–51 % **giro** (el frente se pliega en scaleX, la luz barre, la espalda se despliega); 53–68 % señalizaciones posteriores y entra el **detalle de estampa** (recorte de la ficha, casi a 1:1) en la columna libre; datos de ficha abajo a la izquierda, ficha completa en `<details>`. El botón "Ver espalda" desplaza al punto del giro (una única fuente de verdad: el scroll); sin scrub, alterna por CSS.
- **Lámina sellada (Head of Christ, III; 150svh):** marco, numeral, **título redactado** (tres trazos), silueta tramada con línea de escaneo, contador monumental y, en las últimas 48 h, **el marco se va pintando con el acento** en proporción al tiempo transcurrido.
- **Desbloqueo en vivo (≈3,5 s):** la cuenta se apaga → el título redactado se borra → un haz de luz cruza la lámina por el centro y el trazo de progreso se completa → el velo tramado **se abre desde esa línea** sobre la prenda (que entra con un leve zoom y brillo) → el nombre sube letra a letra → aparecen pie, datos y señalizaciones. Después, un salto instantáneo al punto "asentado" del recorrido (visualmente idéntico: el escenario es sticky) para que el scrub continúe sin deshacer nada.

## Criterios para extender la dirección a las otras seis prendas
1. Añadir `presentation.plate` en `garments.ts`: numeral, pie (solo texto que figure en la estampa o la ficha), `art` si existe recorte, 3–4 señalizaciones por cara con x/y en % del encuadre (verificar con captura; las etiquetas van a los márgenes).
2. Mantener el contraste de campo: prendas oscuras sobre fondos claros cálidos o negro con luz; prendas claras (Crucifixion, Pedrería, Cortes) sobre fondos oscuros. El acento sale de la estampa (rojo 1640, oro Blake, azul Madonna…).
3. No añadir efectos nuevos por prenda: la variación es tema, numeral, pie, señalizaciones y detalle. Si una prenda pide otra coreografía de giro, añadirla como opción de datos, no como componente.
4. Mesh negra: sin estampa posterior relevante → sin detalle; señalizar rubber en goma y marquilla.
5. Rehacer `Collection`, `Agenda` y el cierre con el mismo lenguaje (marcos, numerales, línea fina) antes de retirar las salas V1.

## Recursos visuales pendientes
Fotografía o renders de campaña (hoy mockups de 900–1500 px; el hero los muestra a ≤520 px para no degradarlos), recortes de estampa a mayor resolución (los `*-art.webp` salen del PDF a 534–905 px), paleta y tipografía definitivas.
