import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true }, // export estático: sin optimizador en servidor
  reactStrictMode: true,
  env: {
    // Hora de build: snapshot de servidor para el contador (se re-evalúa en cliente tras hidratar).
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
}

export default nextConfig
