# LANDING MANIFESTO — Contexto persistente

Raíz: `C:\Users\Usuario\Documents\Codes\LANDING MANIFESTO`. Proyecto independiente; todo (código, deps, assets, docs) vive aquí.

## 1. Identidad
**MNFSTO — ART DEPT** (marca de MANIFESTO: arte + moda + cultura skate + diseño). No inventar nombres comerciales ni sustituir esta identidad.

## 2. Objetivo
Landing promocional (no tienda, no plantilla e-commerce) del primer drop: 4 tablas de skate artísticas, descubiertas progresivamente por scroll y desbloqueos temporales. Experiencia editorial/cinematográfica memorable, con movimiento que tenga función.

## 3. Separación respecto a MANIFESTO ART
Existe otro repo ("MANIFESTO", web artística) trabajado por otra sesión en VS Code. PROHIBIDO: modificarlo, tocar sus `CLAUDE.md`, usar sus ramas/remoto, commitear allí, detener sus servidores, copiar sus archivos sin autorización. Despliegue y ciclo de vida independientes.
Puertos: usar **4100** para preview; evitar 3000 y 4010.

## 4. Referencia
https://www.shopify.com/editions/winter2026 — solo como referencia de nivel (primera impresión, ritmo, transiciones, tipografía, móvil). No copiar código, gráficos ni textos. Acceso vía WebFetch devuelve solo estructura (sin tipografía/color/movimiento); inspeccionar en navegador si se necesita más.

## 5. Productos iniciales
1. **Francis Bacon** (Crucifixión, 1933): fondo crema, formas orgánicas marrones/rojizas, horizontal. Presentación cruda, máscaras, fragmentos.
2. **Medusa**: negro, rostro de alto contraste, tipografía roja MNFSTO, escritura blanca. Aparición progresiva por capas.
3. **Basquiat**: tonos cálidos, texturas envejecidas, coronas, personajes. La sección más dinámica; capas y cambios de escala.
4. **William Blake** (El anciano de los días, 1794): negro, dorado/rojizo, tipografía antigua. Ceremonial, luz cálida.
Reglas: no generar/redibujar/distorsionar las tablas; no inventar productos, precios, fechas oficiales ni redes.

## 6. Revelaciones temporales
- Estados por producto: `locked | countdown | revealed`, derivados de `revealAt` (ISO 8601 con zona).
- Contador independiente por producto; no se reinicia al volver; fecha pasada → directamente revelado; cambio en vivo sin recargar.
- El scroll solo dispara la animación de entrada, no el tiempo.
- Transición de revelado distinta por producto (máscara, silueta→imagen, luz).
- Lógica centralizada (`src/lib/reveal.ts`, un `useNow()` compartido); nada duplicado por componente.
- Limitación: usa el reloj del dispositivo (manipulable). Secreto real requeriría tiempo de servidor y no enviar assets antes. Sin backend sin aprobación.
- Fechas actuales = DEMO.

## 7. Arquitectura (APROBADA)
Next.js 16 (App Router) + TypeScript strict + Tailwind v4 + CSS Modules, `output: 'export'` (estático, `images.unoptimized`). GSAP + ScrollTrigger solo para la deriva del hero y la apertura de la sala; el resto es CSS (`@media (scripting: enabled)` para animaciones de entrada → sin JS todo es visible) e IntersectionObserver. Sin Three.js ni smooth-scroll. Leer `node_modules/next/dist/docs/` antes de codificar (`AGENTS.md` lo exige; lo regenera `next dev`).
Mapa:
- `src/data/products.ts` — configuración central (fechas DEMO, tema, imagen de prototipo).
- `src/lib/reveal.ts` — lógica pura de estados (`soon | countdown | revealed`, ventana intensa 48 h). Test: `npm run test:reveal`.
- `src/lib/clock.ts` — reloj compartido (1 intervalo, pausa con pestaña oculta) + overrides dev. `useReveal.ts` — hooks.
- `src/components/`: Nav, Hero, DropIntro, Room (sala de producto, plantilla), Countdown, BoardArt (imagen o silueta CSS), Upcoming, Footer, DevPanel/DevTools (solo dev).
- Tablas no reveladas = silueta CSS, **no se descarga su imagen** (aun así el archivo es público; ver `docs/limitaciones-desbloqueo.md`).
- `scripts/crop-prototype.mjs` genera `public/prototype/*.webp` desde `references/` (assets de PROTOTIPO).

## 8. Convenciones
TypeScript strict; componentes pequeños; datos separados de presentación; HTML semántico; un solo `h1`; metadatos/OG; fuentes autoalojadas con `font-display: swap`; imágenes con dimensiones, AVIF/WebP, lazy salvo LCP. Dependencias solo si ahorran trabajo real.

## 9. Responsive
Mobile-first, 320→2560. Comprobar 320/360/390/430/768/1440/1920 + móvil horizontal. **Cero scroll horizontal accidental**; no usar `overflow-x:hidden` global, corregir la causa. `dvh/svh`, `clamp()`, táctil ≥44px, sin depender de hover.

## 10. Accesibilidad
Teclado completo, foco visible, contraste AA, contadores con texto comprensible y sin anuncios por segundo, `prefers-reduced-motion` respetado, contenido esencial no depende de animación.

## 11. Git
Repo propio, local, sin remoto. Sin push ni despliegue. Commits solo tras aprobar una etapa. Nada destructivo.

## 12. Decisiones artísticas aprobadas
- Stack definitivo (sección 7). Sin Three.js, sin smooth-scroll, scroll nativo.
- Concepto: campaña de moda y arte contemporáneo (no museo). "Llaves" = metáfora de revelación; sin habitaciones 3D ni puertas.
- Paleta base: blanco hueso + negro profundo + acentos cálidos; secciones claras/oscuras alternas; cada tabla puede cambiar la atmósfera de su sala.
- Contadores: fecha independiente por producto; >48 h muestra días·horas·min, ≤48 h horas:min:seg con más presencia (sin urgencia comercial agresiva). Scroll no toca el tiempo.
- Tipografía provisional: Bodoni Moda (display, sin eje óptico), Archivo (UI), IBM Plex Mono (datos). Orden de revelación: 01 Medusa, 02 Bacon, 03 Basquiat, 04 Blake (distinto del orden del brief).
- Mecanismo de prueba: DevPanel solo en `next dev` (no existe en el export).

## 13. Estado actual (Fase 2/3 parcial — primera versión navegable)
Implementado: hero (wordmark monumental + collage de tablas con deriva), "El drop" con indicador vivo de 4 piezas, sala de Medusa (apertura tipo obturador guiada por scroll, estado bloqueado y desbloqueo en vivo con telón/destello), "Próximas revelaciones" (Bacon <48 h, Basquiat días, Blake sin fecha), footer, sistema de contadores, DevPanel. Verificado: typecheck, lint, build estático, 21 comprobaciones Playwright (estados, recarga, movimiento reducido, sin overflow en 8 viewports). **Sin commits** (pendiente de revisión del propietario). Preview: `npm run dev` → http://localhost:4100.

## 14. Pendiente
- Salas propias de Bacon, Basquiat y Blake (la sala de Medusa es la plantilla; `Room` ya acepta cualquier `Product`).
- Sección "Colección completa" (05) y cierre editorial más trabajado.
- Reemplazar assets de prototipo; imágenes AVIF/WebP desktop/móvil; decidir si se quita el borde claro residual del recorte.
- Fuentes definitivas, metadatos/OG/sitemap/robots (hoy `noindex`), Lighthouse/DevTools (no ejecutados), revisión de accesibilidad con lector de pantalla.
- Fechas oficiales; si el secreto debe ser real → tiempo de servidor (ver docs/limitaciones-desbloqueo.md).
- Repasar con el propietario: ritmo del scroll, longitud de la sala (280svh), copy provisional.

## 15. Recursos necesarios
Archivos individuales originales/alta resolución de las 4 tablas (hoy se usan recortes de `references/tablas-manifesto-referencia.png`, ~880 px de ancho), logo, fechas definitivas, textos comerciales, precios/enlaces si aplican, permisos de imagen para uso comercial, firma/autoría de Medusa por confirmar (la tabla muestra una firma manuscrita; el brief solo dice "Medusa").
