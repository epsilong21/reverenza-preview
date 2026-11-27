# V3.6.3 — Corrección de máscaras de nube

## Problema diagnosticado

Las nubes de V3.6.2 usaban máscaras alfa **geométricas** (círculos, elipses, rectángulos
redondeados) aplicadas sobre recortes del fresco Tiepolo. Esto producía:

- Bordes geométricos artificiales que cortan la pintura
- Cielo azul-gris visible dentro de la forma geométrica
- Aspecto de "lámina semi-transparente" (collage)
- Pérdida de volumen pictórico
- Superposiciones visibles entre capas

## Solución: máscara orgánica por calidez cromática

### Principio

Los frescos de techo de Tiepolo tienen un gradiente cromático natural:
- **Nubes**: tonos cálidos (durazno, rosa, crema) → `warmth = max(0, (R-B) + (R-G)×0.3)` alta
- **Cielo**: tonos fríos (azul-gris, lavanda) → warmth baja

La señal de warmth discrimina nube de cielo siguiendo los contornos *pintados* naturales.

### Script: `scripts/mask-cloud-warmth.mjs`

```
node scripts/mask-cloud-warmth.mjs <input> <output> [opciones]
  --crop x,y,w,h        Recortar antes de procesar
  --warmth-weight N      Peso de la señal de calidez (default: 1.0)
  --density-weight N     Peso de la densidad pictórica (default: 0.3)
  --threshold N          Por debajo → transparente (default: 0.15)
  --solid N              Por encima → opaco (default: 0.55)
  --blur N               Radio de suavizado gaussiano (default: 3)
  --preview              Guardar también una previsualización de la máscara
```

### Parámetros finales (near-2 desde cloud-2.webp)

```
--crop 1000,100,750,750 --threshold 0.12 --solid 0.22
--blur 5 --warmth-weight 1.5 --density-weight 0.1
```

| Métrica | Resultado |
|---------|-----------|
| Transparente | 22.4% |
| Sólido | 19.4% |
| Semi-transparente | 58.2% |
| Cloudness range | 0.010 – 0.495 |
| Tamaño archivo | 55 KB (vs 158 KB geométrica) |

### Innovación: recoloración de cielo

Los píxeles de cielo (warmth baja) tienen tono azul-gris que contrasta contra
el fondo crema `#d6cdc2` del stage. Para evitar un rectángulo teñido visible,
el script **recolorea el RGB de los píxeles de cielo hacia crema** proporcional
a su cloudness:

```
cloudFactor = clamp((cloudness - threshold) / (solid - threshold))
pixel.RGB = original.RGB × cloudFactor + crema × (1 - cloudFactor)
```

Resultado: sobre fondo crema, el cielo es **invisible**. La nube emerge y se
disuelve orgánicamente desde/hacia el fondo.

### Edge feathering

Suavizado en los bordes del recorte rectangular (6% de la dimensión menor)
con smoothstep multiplicativo. Evita bordes duros sin reducir el núcleo sólido.

## Comparación visual

| Aspecto | Geométrica (V3.6.2) | Orgánica (V3.6.3) |
|---------|---------------------|--------------------|
| Bordes | Círculo/elipse artificial | Sigue contornos pintados |
| Cielo | Azul-gris visible | Invisible en crema |
| Volumen | Lámina plana | Masa pictórica |
| Superposición | Collage evidente | Fusión natural |
| mix-blend-mode | multiply (diseño original) | **normal** (preferido) |

Capturas comparativas: `cloud-mask-v363-comparison.gif` (descargado en navegador),
capturas individuales en `AppData/Local/Temp/claude-chrome-screenshots-*/`.

## Resultado de prueba sin multiply

**Hallazgo clave**: la máscara orgánica funciona mejor en **blend mode normal**.

- `multiply` produce doble transparencia (alfa + blend) → nube casi invisible
- `normal` preserva los tonos cálidos del fresco → materialidad real
- La recoloración de cielo *requiere* composición normal para ser efectiva

## Limitaciones documentadas

1. **Contraste bajo**: los tonos cálidos de la nube son cercanos al fondo crema.
   La nube es sutil/atmosférica, no dramática. Puede ser apropiado para un elemento
   de fondo, pero si se necesita más presencia visual, se requieren fuentes con más
   contraste o post-procesado de saturación.

2. **Dependencia del fondo**: la recoloración de cielo es específica para `#d6cdc2`.
   En otros fondos, los píxeles recoloreados serían visibles. Aceptable porque el
   stage del cloud motion siempre usa crema.

3. **Señal estrecha**: en frescos Tiepolo el rango de warmth es estrecho (0.010–0.495)
   porque toda la superficie es cálida. Funciona, pero con poco margen.

4. **Sin multiply**: el diseño original V3.5 se basaba en `mix-blend-mode: multiply`.
   La máscara orgánica lo descarta a favor de blend normal. Esto cambia la estética:
   en multiply las nubes oscurecían el fondo; en normal lo superponen.

5. **Una sola nube probada**: solo se procesó near-2 (cloud-2.webp, crop derecho).
   Las otras cinco nubes necesitan recortes y parámetros optimizados individualmente.

## Archivos producidos

- `scripts/mask-cloud-warmth.mjs` — script de máscara orgánica (reutilizable)
- `public/cloud-lab/near2-organic.webp` — nube final (750×750, 55 KB)
- `public/cloud-lab/test-v363.html` — comparador estático (Organic/Geometric toggle)
- `src/app/motion-lab/cloud-mask-v363/` — lab GSAP con animación (3 archivos)
- `public/cloud-lab/test-cloud-v3.png` — iteración intermedia (descartable)
- `public/cloud-lab/test-cloud-crop.png` — iteración intermedia (descartable)

## Siguiente paso

**Decisión del propietario**: ¿la calidad orgánica es satisfactoria como dirección
para las seis nubes? Si sí:

1. Procesar las 5 nubes restantes con `mask-cloud-warmth.mjs`, optimizando recorte
   y parámetros para cada fuente (cloud-1, cloud-2, cloud-3)
2. Actualizar `CloudMotionLab.tsx` para usar los nuevos assets
3. Retirar `mix-blend-mode: multiply` del CSS
4. Ajustar opacidades/escalas del GSAP engine para compensar el cambio de blend mode
5. Evaluar si el contraste bajo es aceptable o si se necesitan fuentes más intensas

Si no es satisfactoria: documentar la inviabilidad de la extracción automática y
considerar alternativas (máscaras manuales en editor de imagen, nubes generadas,
texturas de stock con alfa nativo).
