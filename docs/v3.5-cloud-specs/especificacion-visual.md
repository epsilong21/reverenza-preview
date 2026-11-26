# REVERENZA V3.5 — Especificación visual de cielos

## Contexto

La introducción de REVERENZA necesita un cielo pictórico como telón de fondo para el título monumental. La V3.4.1 usaba recortes de frescos de Tiepolo procesados con desenfoque, que producían superficies difusas sin volumen reconocible. Se necesitan recursos originales con calidad pictórica real.

## Requisitos técnicos comunes

### Formato de entrega
- **Escritorio:** 2560×1440 px (16:9), exportar también a 1920×1080
- **Móvil:** 1080×1920 px (9:16)
- Formato: PNG sin compresión o TIFF (se convertirá a WebP con `sharp`)
- Sin texto incrustado. REVERENZA es tipografía HTML
- Sin bordes duros visibles. Los bordes de la imagen se funden con el fondo
- Color space: sRGB

### Composición
- El cielo ocupa toda la imagen; no hay horizonte ni suelo
- Las nubes deben tener bordes orgánicos definidos, no manchas difusas
- Dirección de luz consistente: fuente principal desde la izquierda superior
- **Espacio tipográfico:** zona central (40–60% del ancho, 30–50% de la altura) donde las nubes NO dominan. Puede haber neblina leve o resplandor, pero la masa nubosa principal rodea ese espacio por los lados y por arriba/abajo
- Profundidad mínima de tres planos: nubes lejanas difusas, masa principal definida, fragmentos cercanos con más textura

### Capas para composición CSS
El sistema actual usa tres capas independientes (cloud-1, cloud-2, cloud-3) composited con `mix-blend-mode: multiply` sobre un fondo crema `#d6cdc2`. Cada capa se anima por separado (opacidad + traslación).

**Opción ideal:** entregar el cielo como tres capas separadas con fondo transparente (PNG con alfa), diseñadas para superponerse.

**Opción aceptable:** entregar un cielo completo como imagen única. Se segmentará posteriormente en capas vía script.

### Materialidad
- Aspecto de pintura al óleo o fresco. NO fotorealista, NO render 3D
- Pinceladas o textura pictórica visibles en un zoom moderado
- Iluminación cálida, NO fría ni azul dominante
- Sensación de interior de cúpula de iglesia italiana del siglo XVIII

---

## Propuesta A — Cielo pictórico luminoso y volumétrico

### Referencia estética
Giambattista Tiepolo, Giovanni Battista Piazzetta, frescos de techos barrocos italianos. La luz dorada de un atardecer o amanecer filtrada entre masas de nubes.

### Paleta
| Rol | Color | Hex aprox. |
|---|---|---|
| Fondo base (CSS, no en imagen) | Crema cálido | `#d6cdc2` |
| Nube principal: luz | Rosa cálido / melocotón | `#e8c4a8` |
| Nube principal: sombra | Rosa grisáceo | `#c4a898` |
| Cielo entre nubes | Azul grisáceo pálido | `#b8c0c8` |
| Resplandor dorado | Dorado bajo / ámbar | `#d4a85c` |
| Nube lejana | Crema rosado | `#dcc8b8` |
| Nube cercana: luz | Blanco cálido roto | `#eee4d6` |
| Nube cercana: sombra | Tierra rosada | `#a08878` |

### Descripción de la composición
Cielo luminoso visto desde abajo. Las nubes se abren hacia el centro dejando un claro donde caerá REVERENZA. La luz dorada entra desde la esquina superior izquierda, iluminando el borde inferior de las nubes principales y creando un resplandor difuso en el claro central.

**Plano lejano (cloud-1):** banco extenso de nubes suaves en la parte superior, con tonos rosa-crema. Desenfoque natural de distancia. Cubre ~40% del cielo superior.

**Plano medio (cloud-2):** la masa nubosa principal. Dos o tres grandes volúmenes que flanquean el espacio central por izquierda y derecha. Bordes iluminados por la luz dorada. Las sombras internas muestran profundidad real. Esta capa define la forma del "claro" para el título.

**Plano cercano (cloud-3):** fragmentos de nube en primer plano, más texturados, que flotan en las esquinas inferiores y crean profundidad. Wispy, con bordes translúcidos.

### Iluminación
- Fuente principal: superior izquierda, dorada cálida
- Los bordes de nube bañados por la luz brillan en rosa-dorado
- El claro central tiene un resplandor difuso cálido (no blanco puro)
- Las sombras de las nubes NO son negras ni marrones oscuras; son rosa-gris o malva

### Adaptación móvil (9:16)
La composición vertical amplifica la verticalidad: las nubes flanquean por arriba y abajo más que por los lados. El claro central se desplaza ligeramente hacia el tercio superior (donde estará el título en móvil). Las nubes cercanas (plano 3) se concentran en la mitad inferior.

---

## Propuesta B — Cielo pictórico con profundidad dramática

### Referencia estética
Tiepolo + Caravaggio atmospheric: mantiene la base luminosa pero introduce mayor contraste dentro de las masas nubosas. No es un cielo nocturno ni tormentoso; es un cielo al atardecer donde la luz lucha contra la profundidad.

### Paleta
| Rol | Color | Hex aprox. |
|---|---|---|
| Fondo base (CSS, no en imagen) | Crema cálido | `#d2c8bc` |
| Nube: luz directa | Melocotón intenso | `#e8b888` |
| Nube: media sombra | Siena rosada | `#a88878` |
| Nube: sombra profunda | Tierra morada | `#705848` |
| Cielo entre nubes | Azul grisáceo medio | `#8898a8` |
| Haz de luz | Dorado cálido | `#d8a048` |
| Nube cercana: luz | Crema luminoso | `#e8d8c4` |
| Nube cercana: sombra | Siena oscuro | `#886858` |

### Descripción de la composición
El mismo cielo visto desde abajo, pero con un haz de luz más definido que atraviesa las nubes hacia el espectador. Las nubes tienen más masa, más escultura interna, y las sombras son más profundas. La sensación es de aproximarse a algo a través de un techo de nubes que se abre.

**Plano lejano (cloud-1):** cielo visible entre las nubes, con gradiente de azul grisáceo a dorado donde la luz penetra. Las nubes lejanas son más sólidas que en A, con sombras internas visibles.

**Plano medio (cloud-2):** nubes con volumen dramático. Los bordes iluminados contrastan fuertemente con las sombras internas. La apertura central es más estrecha y más definida, como un "ojo" de luz hacia el que convergen las masas.

**Plano cercano (cloud-3):** fragmentos más oscuros y definidos que en A. Crean la sensación de estar dentro de las nubes. Los bordes todavía tienen translucidez dorada, pero el cuerpo de cada fragmento tiene profundidad.

### Iluminación
- Fuente principal: central-superior, más dirigida que en A
- El haz de luz crea un gradiente de dorado a crema en el centro
- Los bordes iluminados son más intensos (melocotón/dorado vs. rosa)
- Las sombras internas llegan hasta siena oscuro, creando volumen escultórico
- El contraste general es mayor, pero el tono dominante sigue siendo CÁLIDO (no frío)

### Adaptación móvil (9:16)
La composición vertical enfatiza la sensación de "mirar hacia arriba a través de las nubes". El haz de luz baja más verticalmente. Las nubes dramáticas se concentran en los tercios superior e inferior, con el canal de luz atravesando el centro vertical.

---

## Referencia cruzada: lo que NO funciona

| Problema V3.3/V3.4.1 | Requisito V3.5 |
|---|---|
| Recortes de fresco desenfocados → manchas sin volumen | Nubes con bordes orgánicos y sombras internas |
| Fondo marrón casi negro | Fondo crema/luminoso; sombras máximo tierra rosada |
| Tint uniforme destruye paleta natural | Colores naturales: rosa, crema, dorado, azul grisáceo |
| Sin profundidad entre planos | Tres planos con distancia reconocible |
| Sin espacio intencional para título | Claro central diseñado para REVERENZA |
| Blur extremo (σ 14–22) | Blur mínimo; textura pictórica preservada |
