import { Archivo_Black, Barlow_Condensed } from 'next/font/google'

/**
 * V1.4.2 — tipografías candidatas para el título monumental (propuesta A/B; la definitiva la elige el propietario).
 * next/font las autoaloja en el build (sin petición a Google en ejecución) y el navegador solo las descarga si la variante se usa.
 */
export const barlow = Barlow_Condensed({ subsets: ['latin'], weight: '800', variable: '--font-barlow-cond', display: 'swap' })
export const archivoBlack = Archivo_Black({ subsets: ['latin'], weight: '400', variable: '--font-archivo-black', display: 'swap' })
