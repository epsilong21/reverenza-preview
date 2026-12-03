import type { NextConfig } from 'next'

// Build de publicación (GitHub Pages): PAGES_BASE_PATH=/reverenza-preview npm run build. Sin la variable, todo queda como en local.
const basePath = process.env.PAGES_BASE_PATH ?? ''

// Build de LANZAMIENTO (scripts/build-release.mjs): carpeta propia para que el export protegido
// no se mezcle nunca con out/ ni con .next-pages/, que sí contienen el catálogo completo.
const releaseDistDir = process.env.RELEASE_DIST_DIR ?? ''

const nextConfig: NextConfig = {
  output: 'export',
  ...(releaseDistDir
    ? { distDir: releaseDistDir, ...(basePath ? { basePath, trailingSlash: true } : {}) }
    : basePath
      ? { basePath, trailingSlash: true, distDir: '.next-pages' } // distDir propio: no pisa out/ local
      : {}),
  images: { unoptimized: true }, // export estático: sin optimizador en servidor
  reactStrictMode: true,
  env: {
    // <Image unoptimized> no antepone basePath a los src absolutos de public/: se hace a mano en EditionsStudy.
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_PREVIEW: basePath ? '1' : '',
    // Modo de la landing, fijado en el build: REVERENZA_MODE=presentation (todo revelado) | scheduled (por fechas, valor por defecto). Ver src/lib/mode.ts.
    NEXT_PUBLIC_REVERENZA_MODE: process.env.REVERENZA_MODE === 'presentation' ? 'presentation' : 'scheduled',
    // Hora de build: snapshot de servidor para el contador (se re-evalúa en cliente tras hidratar).
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
}

export default nextConfig
