/**
 * Formas públicas y atmósfera del hueco sellado (V7.2).
 *
 * Vive aparte de `release.ts` a propósito: ese módulo importa el catálogo completo, así que cualquier
 * componente cliente que tomara de él una constante arrastraría las ocho fichas al JS público —
 * exactamente el fallo que V7.2 corrige. Aquí no hay datos de prendas, solo tipos y constantes de
 * escena, de modo que el cliente puede importarlo sin abrir nada.
 */

export interface PublicImage {
  src: string
  width: number
  height: number
}

/** Hueco de una prenda NO publicada. No contiene nada derivado de la pieza. */
export interface SealedSlot {
  /** Identificador opaco: el id real (`cortes`) ya sería el nombre. */
  slot: string
  order: number
  ordinal: string
  numeral: string
  /** Texto neutro de los datos ("Prenda 07"); no describe la pieza. */
  teaser: string
  /** Solo si hay fecha autorizada. `null` = por confirmar. */
  revealAtMs: number | null
  state: 'countdown' | 'soon'
}

export interface Chapter {
  lightX: string
  lightY: string
  lightColor: string
  lightRadius: string
}

/** Prenda publicada: los datos de ficha, ya autorizados por la fecha. */
export interface ReleasedCinema {
  id: string
  order: number
  ordinal: string
  numeral: string
  name: string
  colorEn: string
  layout: string
  theme: { bg: string; fg: string; accent: string }
  chapter: Chapter
  views: { front: PublicImage; back: PublicImage }
  art: PublicImage | null
}

export type CinemaUnit =
  | ({ released: true } & ReleasedCinema)
  | ({ released: false } & SealedSlot)

/** Atmósfera del hueco sellado: la MISMA para todos, para que el tono no delate la pieza. */
export const SEALED_THEME = { bg: '#141210', fg: '#ece6d8', accent: '#8d8275' } as const
export const SEALED_CHAPTER: Chapter = {
  lightX: '50%', lightY: '16%', lightColor: 'rgba(180,165,135,0.16)', lightRadius: '58% 46%',
}
