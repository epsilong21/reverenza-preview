import { Archivo_Black } from 'next/font/google'

/**
 * V1.4.2 — título monumental definitivo: Archivo Black (opción B elegida por el propietario).
 * next/font la autoaloja en el build (sin petición a Google en ejecución).
 */
export const archivoBlack = Archivo_Black({ subsets: ['latin'], weight: '400', variable: '--font-archivo-black', display: 'swap' })
