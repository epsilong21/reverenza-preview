import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['archive/**', '.next/**', '.next-pages/**', 'out/**', 'out-release/**', '.next-release/**', '.qa-release/**', 'build/**', 'next-env.d.ts', 'scripts/**']),
])
