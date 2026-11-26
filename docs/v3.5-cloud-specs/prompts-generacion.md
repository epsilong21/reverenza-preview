# Prompts de generación — REVERENZA V3.5

Prompts optimizados para generadores de imagen (Midjourney, DALL-E 3, Stable Diffusion XL, Flux). Ajustar la sintaxis según la plataforma que se utilice.

---

## PROPUESTA A — Cielo pictórico luminoso y volumétrico

### A-Desktop (16:9, 2560×1440)

**Prompt principal:**

```
Baroque ceiling fresco painting of a luminous sky seen from below, Giambattista Tiepolo style. Warm golden light entering from the upper left illuminates the edges of soft volumetric clouds. The clouds part in the center leaving a clear warm glowing opening. Pink, cream, peach and pale grey-blue palette. The cloud masses frame a central clear space. Visible brushstroke texture, oil painting materiality. No figures, no architecture, no ground, no horizon — only sky and clouds. Warm cream and golden atmospheric light. Italian Baroque fresco technique.
```

**Parámetros sugeridos:**
- Aspect ratio: 16:9
- Style: painting, fresco, baroque art
- Negatives: photorealistic, 3D render, text, letters, figures, people, angels, buildings, ground, landscape, dark, night, cold blue, digital art

### A-Mobile (9:16, 1080×1920)

**Prompt principal:**

```
Vertical baroque ceiling fresco painting of a luminous sky seen from below, Tiepolo style. Warm golden light from above illuminates volumetric clouds that part vertically, creating a tall central opening. Clouds concentrate in the upper and lower thirds with a warm glowing channel through the center. Pink, cream, peach and pale grey-blue palette. Oil painting brushstroke texture. No figures, no architecture — only sky and clouds filling the entire vertical composition. Italian Baroque fresco warmth and luminosity.
```

**Parámetros sugeridos:**
- Aspect ratio: 9:16
- Style: painting, fresco, baroque art
- Negatives: same as desktop + horizontal composition

---

## PROPUESTA B — Cielo pictórico con profundidad dramática

### B-Desktop (16:9, 2560×1440)

**Prompt principal:**

```
Baroque ceiling fresco painting of a dramatic sky seen from below, Tiepolo meets Caravaggio atmosphere. A defined beam of warm golden light breaks through heavy volumetric clouds in the center. Strong contrast between illuminated cloud edges in peach-gold and deep sienna-mauve shadows within the cloud masses. The clouds form a dramatic opening with an eye of light at center. Visible cloud depth and sculptural volume. Pink, sienna, gold and grey-blue palette. Oil painting with thick impasto highlights on cloud edges. No figures, no architecture, no ground — only sky and dramatic clouds. Warm tones throughout, never cold or blue-dominant.
```

**Parámetros sugeridos:**
- Aspect ratio: 16:9
- Style: painting, baroque art, chiaroscuro
- Negatives: photorealistic, 3D render, text, letters, figures, people, angels, buildings, ground, storm, rain, lightning, cold, night, dark background, black

### B-Mobile (9:16, 1080×1920)

**Prompt principal:**

```
Vertical baroque ceiling fresco painting of a dramatic sky seen from below, Tiepolo meets Caravaggio. A vertical beam of warm golden light descends through heavy sculptural clouds. Strong contrast between peach-gold lit edges and deep sienna shadows within cloud masses. The light channel runs vertically through the center, clouds mass at top and bottom. Oil painting with impasto texture on highlights. Pink, sienna, gold and grey-blue palette. No figures, no architecture — only sky and dramatic volumetric clouds. The sensation of looking up through a cathedral of clouds. Warm tones dominant.
```

**Parámetros sugeridos:**
- Aspect ratio: 9:16
- Style: painting, baroque art, chiaroscuro
- Negatives: same as desktop

---

## Variaciones adicionales sugeridas

Si el generador permite variaciones, producir también:

### Capas separadas (para cualquier propuesta)

**cloud-far (capa lejana):**
```
Soft distant clouds at the top of a baroque fresco sky, seen from below. Pale pink-cream tones, gentle brushstrokes, slight atmospheric blur from distance. Transparent edges that fade to nothing. Only clouds on a fully transparent background. Tiepolo palette.
```

**cloud-mid (capa media):**
```
Main volumetric cloud masses of a baroque fresco sky. Two large cloud formations flanking a central opening, with illuminated peach-gold edges and pink-grey shadows. Oil painting texture. Clear defined edges with some translucency. On a fully transparent background. Tiepolo style.
```

**cloud-near (capa cercana):**
```
Close foreground cloud fragments of a baroque fresco. Wispy, textured, with translucent golden edges. Small irregular cloud pieces concentrated in corners and bottom. Most visible brushstroke texture. On a fully transparent background. Italian fresco warmth.
```

---

## Notas de postproducción

Independientemente del generador:

1. **No incrustar texto.** REVERENZA es tipografía HTML (`Bodoni Moda`, `clamp(52px, 10.8vw, 200px)`).
2. **Preservar los bordes suaves.** Si la imagen tiene bordes duros, fundir con gradiente radial hacia transparencia.
3. **Verificar el espacio central.** Superponer "REVERENZA" en Bodoni para confirmar legibilidad antes de aprobar.
4. **Mantener la calidez.** Si el generador produce tonos fríos, ajustar color temperature +5–10% antes de entregar.
5. **Resolución mínima:** 2560×1440 para desktop, 1080×1920 para móvil. Upscale si es necesario.
6. **Formato:** PNG-24 sin compresión o TIFF. Se convertirá a WebP con `sharp` (quality 85).

## Resumen de entregas necesarias

| ID | Propuesta | Formato | Resolución mínima |
|---|---|---|---|
| A-D | A luminoso | 16:9 desktop | 2560×1440 |
| A-M | A luminoso | 9:16 móvil | 1080×1920 |
| B-D | B dramático | 16:9 desktop | 2560×1440 |
| B-M | B dramático | 9:16 móvil | 1080×1920 |

Opcional pero preferible: cada imagen como tres capas separadas con transparencia (far, mid, near).
