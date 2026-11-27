# REVERENZA V3.7.3 — Diagnóstico final de oclusión

Checkpoint: `cd0d514` (V3.7.2)  
Fecha: 2026-11-27

---

## Defectos reportados (V3.7.2)

| # | Defecto | Estado |
|---|---------|--------|
| 1 | Borde vertical artificial en near-2 durante approach | **Limitación del asset** — documentada |
| 2 | El núcleo de la nube no oculta suficientemente el retículo central | **Corregido** (opacidad pico 0.98) |
| 3 | Nube visible al 0% y al 100% de progreso | **Corregido** (gsap.set + CSS fallback) |

---

## Causas raíz

### Defecto 1 — Borde vertical artificial

**Causa:** `near2-organic.webp` mide 950×941 px (aspecto ≈1:1). En un viewport 16:9 (1440×900), la nube necesita `scale ≥ 2.8` solo para que su ancho visual iguale el ancho del viewport. Durante la fase de approach (30% del progreso), la escala era 1.7 → el borde derecho con su feather de ~50 px de transparencia alfa quedaba dentro del viewport como un "telón" vertical.

**Análisis cuantitativo (desktop 1440×900):**
- Elemento: height 95% del stage ≈ 770 px → width ≈ 777 px → half ≈ 389 px
- Feather derecho: últimos 49 px del asset (x=901→950, alfa 230→0)
- A scale 1.7 (V3.7.2): borde visual derecho en ~1181 px → feather entre 1098–1181 px, **bien dentro** del viewport de 1440 px
- A scale 2.2 (V3.7.3): borde visual derecho en ~1287 px → feather entre 1192–1287 px, **todavía dentro** pero más al borde
- A scale 2.8: borde visual en ~1479 px → feather entre 1382–1479 px, **en el límite** del viewport
- Para eliminación total se necesitaría scale ≥ 3.0 en la fase de approach, lo que distorsiona la narrativa (la nube ya cubre 200%+ del viewport)

**Conclusión:** No es un defecto de código sino una limitación geométrica del asset. near-2 no fue diseñada para oclusión en viewports anchos. En **móvil** (390×844, aspecto 1:2.16) la oclusión es perfecta a todas las escalas porque el ancho del viewport es menor que el del asset escalado.

### Defecto 2 — Oclusión insuficiente del retículo

**Causa:** Opacidad máxima en V3.7.2 era 0.95. La luminancia variable de la nube (162–219) permitía que el retículo (rgba 30,21,12 / 0.2–0.3) se viera a través de las zonas más claras.

**Corrección:** Opacidad pico subida a 0.98 en la fase de oclusión. El retículo queda visualmente oculto en los tres viewports probados.

### Defecto 3 — Nube visible en 0% y 100%

**Causa dual:**

1. **CSS:** `.soloCloud` sin posición inicial offscreen → antes de que GSAP se ejecute, la imagen se renderiza en su posición CSS por defecto (top:0, left:0, dentro del stage).

2. **GSAP:** V3.7.2 usaba `tl.set(el, {...}, 0)` dentro del timeline pausado. Un `tl.set` a t=0 NO se ejecuta hasta que el timeline se renderiza por primera vez (play o seek). Mientras tanto, el elemento queda en su posición CSS.

**Corrección:**
- CSS: `transform: translateX(200vw)` en `.soloCloud` → offscreen por defecto antes de que JS cargue
- JS: `gsap.set(el, {...})` standalone (ejecución inmediata) + `tl.render(0, true, true)` para forzar la captura de FROM values
- `entryStart = 0` (no 0.001) → el primer tween captura los valores del gsap.set como FROM
- Margen offscreen aumentado a `vw + half + 200` (inicio) y `-(half * (1 + exitScale) + 200)` (fin)

---

## Cambios realizados

### `CloudMotionLab.module.css`
- `.soloCloud`: añadido `transform: translateX(200vw)` como estado inicial CSS

### `CloudMotionLab.tsx` — `buildOcclusionMode()`
- `tl.set(el, {...}, 0)` → `gsap.set(el, {...})` standalone
- `entryStart`: `0.001` → `0`
- Añadido `tl.render(0, true, true)` tras construir el timeline
- Escalas: 1.2 / 1.7 / 2.2 / 2.6 → **1.5 / 2.2 / 2.8 / 3.2**
- Posiciones: cx(0.72) / cx(0.38) / cx(0.12) → **cx(0.62) / cx(0.30) / cx(-0.02)**
- Opacidades: 0.92 / 0.94 / 0.95 / 0.90 → **0.93 / 0.96 / 0.98 / 0.93**

### Sin cambiar
- Modo ensemble (100% preservado)
- Ningún archivo fuera de `/motion-lab/cloud-motion-v36`
- No se crearon máscaras nuevas

---

## Verificación — Playwright (headless Chromium)

| Viewport | Overflow | Nube 0% | Nube 100% | Console | Resultado |
|----------|----------|---------|-----------|---------|-----------|
| 390×844 (mobile) | PASS | PASS (offscreen) | PASS (offscreen) | 0 errores | **PASS** |
| 844×390 (landscape) | PASS | PASS (offscreen) | PASS (offscreen) | 0 errores | **PASS** |
| 1440×900 (desktop) | PASS | PASS (offscreen) | PASS (offscreen) | 0 errores | **PASS** |

Capturas por fase: `docs/reverenza-v373-qa/` (8 fases × 3 viewports = 24 PNGs).

TypeScript: clean. ESLint: clean. Build estático: clean.

---

## Evaluación visual por viewport

### Mobile (390×844) — Oclusión excelente
La nube cubre el 100% del viewport en todas las fases a partir de entry. El aspecto 1:2.16 favorece al asset cuadrado. Sin feather visible. Retículo completamente oculto en oclusión.

### Landscape (844×390) — Oclusión muy buena
El aspecto 2.16:1 es el más exigente, pero la nube a 75% de height (292 px) × scale 2.8 produce un ancho visual de ~835 px, suficiente para los 844 px del viewport. Feather mínimo en el borde derecho.

### Desktop (1440×900) — Oclusión funcional con feather residual
El feather derecho del asset sigue siendo visible durante approach (30%) y el inicio de occlusion (55%). A occlusion peak (68%) es más sutil pero detectable. No es un "borde artificial" abrupto — es un gradiente suave de transparencia — pero un ojo atento lo detecta como una transición que no corresponde a una nube real.

---

## Limitaciones documentadas

### near-2 NO es óptima para oclusión en viewports anchos

**Especificación para una nube de oclusión dedicada:**

1. **Aspecto mínimo 2:1** (p. ej. 2000×1000 px), preferiblemente 2.5:1
2. **Feather perimetral ≤ 20 px** (actual: ~50 px)
3. **Núcleo opaco (alfa > 240)** cubriendo ≥ 90% del ancho del asset (actual: 89.8% — cercano pero con la geometría equivocada)
4. **Textura con luminancia media 180–200** para una oclusión uniforme sin zonas brillantes que dejen ver el contenido
5. **Formato:** WebP con alfa, ≤ 150 KB
6. **Sin contorno reconocible:** la nube se usa a escalas de 1.5× a 3.2×, así que los detalles de borde se magnifican

Con un asset de estas especificaciones, la oclusión sería convincente a scales ≤ 1.8, eliminando el feather en todos los viewports sin distorsionar la escala narrativa.

### Workarounds posibles sin nuevo asset
- Forzar scale ≥ 3.0 en approach → elimina feather pero la nube ocupa 200%+ del viewport, perdiendo la sensación de aproximación progresiva
- Aplicar un gradiente CSS (`mask-image: linear-gradient(to right, black 90%, transparent)`) al borde derecho → enmascara el feather pero introduce un corte geométrico que puede ser peor
- Usar dos capas de near-2 con offsets → duplica peso de GPU, complejidad

**Recomendación:** producir un asset dedicado según la especificación anterior.

---

## Archivos de evidencia

```
docs/reverenza-v373-qa/
├── desktop-00-idle.png          ← nube invisible (PASS)
├── desktop-01-entry.png
├── desktop-02-approach.png      ← feather visible (limitación)
├── desktop-03-occlusion-mid.png
├── desktop-04-occlusion-peak.png ← retículo oculto (PASS)
├── desktop-05-exit.png
├── desktop-06-exit-late.png
├── desktop-07-done.png          ← nube invisible (PASS)
├── mobile-00-idle.png
├── mobile-01-entry.png
├── mobile-02-approach.png
├── mobile-03-occlusion-mid.png
├── mobile-04-occlusion-peak.png ← oclusión total (PASS)
├── mobile-05-exit.png
├── mobile-06-exit-late.png
├── mobile-07-done.png
├── landscape-00-idle.png
├── landscape-01-entry.png
├── landscape-02-approach.png
├── landscape-03-occlusion-mid.png
├── landscape-04-occlusion-peak.png
├── landscape-05-exit.png
├── landscape-06-exit-late.png
└── landscape-07-done.png
```
