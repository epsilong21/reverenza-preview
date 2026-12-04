/**
 * REVERENZA â€” AUTORIDAD ÃšNICA DE DISPONIBILIDAD (V7.2).
 *
 * QuÃ© resuelve: hasta V7.1 el cine montaba las ocho prendas con sus imÃ¡genes y nombres aunque la fecha
 * no hubiera llegado. Ocultar en CSS o comprobar la fecha en el cliente no protege nada: el archivo ya
 * viajaba en el HTML, en el JS pÃºblico y en el despliegue.
 *
 * CÃ³mo lo resuelve: la disponibilidad se decide UNA sola vez, EN EL BUILD (reloj del servidor), y lo que
 * sale de aquÃ­ es la Ãºnica forma pÃºblica de la colecciÃ³n. Una prenda no publicada no produce nombre,
 * imagen, tela, corte, estampa, tema ni identificador legible: solo un hueco numerado.
 *
 * âš  Este mÃ³dulo importa el catÃ¡logo completo: es cÃ³digo de SERVIDOR. Solo puede usarse desde Componentes
 *   de Servidor (la ruta V7.2 lo hace en `EditorialLandingV72`). Si un componente `'use client'` lo
 *   importa, el catÃ¡logo entero vuelve al bundle pÃºblico y la protecciÃ³n desaparece.
 *   `scripts/verify-release.mjs` lo comprueba sobre el export.
 */
import { garments, type Garment } from '@/data/garments'
import type { Chapter, CinemaUnit, PublicImage } from './releaseShapes'
import { SEALED_CHAPTER } from './releaseShapes'
import type { ReverenzaMode } from './reveal'
import { resolveRevealInMode } from './reveal'

/** Instante del build. `REVERENZA_NOW` (ISO) permite construir un despliegue de una fecha concreta. */
export function releaseNow(): number {
  const raw = process.env.REVERENZA_NOW
  const t = raw ? Date.parse(raw) : NaN
  return Number.isNaN(t) ? Date.now() : t
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/** Las ocho prendas anunciadas. La novena (`imagesPending`) sigue solo en el inventario interno. */
const COLLECTION: readonly Garment[] = garments.filter((g) => !g.imagesPending && g.order <= 8)
export const COLLECTION_TOTAL = COLLECTION.length

export type {
  Chapter,
  CinemaUnit,
  PublicImage,
  ReleasedCinema,
  SealedSlot,
} from './releaseShapes'
export { SEALED_CHAPTER, SEALED_THEME } from './releaseShapes'

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ ConfiguraciÃ³n de escena (no es dato de ficha) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const COLOR_EN: Record<string, string> = {
  'blake-ancient': 'Black washed',
  crucifixion: 'Ecru',
  'head-of-christ': 'Black',
  'saint-peter': 'Charcoal',
  madonna: 'Slate blue',
  pedreria: 'Ecru',
  cortes: 'Taupe',
  'mesh-negra': 'Black',
}

const ART_SRC: Record<string, PublicImage> = {
  'blake-ancient': { src: `${BP}/reverenza/blake-ancient-art.webp`, width: 620, height: 784 },
  crucifixion: { src: `${BP}/reverenza/crucifixion-art.webp`, width: 620, height: 784 },
  'head-of-christ': { src: `${BP}/reverenza/head-of-christ-art.webp`, width: 620, height: 784 },
  'saint-peter': { src: `${BP}/reverenza/saint-peter-art.webp`, width: 620, height: 784 },
  madonna: { src: `${BP}/reverenza/madonna-art.webp`, width: 620, height: 784 },
  pedreria: { src: `${BP}/reverenza/pedreria-art.webp`, width: 620, height: 784 },
}

const CHAPTERS: Record<string, Chapter> = {
  'blake-ancient': { lightX: '72%', lightY: '12%', lightColor: 'rgba(220,170,60,0.32)', lightRadius: '65% 55%' },
  crucifixion: { lightX: '28%', lightY: '18%', lightColor: 'rgba(190,70,30,0.26)', lightRadius: '55% 50%' },
  'head-of-christ': { lightX: '76%', lightY: '28%', lightColor: 'rgba(210,130,50,0.28)', lightRadius: '52% 58%' },
  'saint-peter': { lightX: '50%', lightY: '8%', lightColor: 'rgba(170,155,110,0.22)', lightRadius: '62% 42%' },
  madonna: { lightX: '32%', lightY: '18%', lightColor: 'rgba(90,140,190,0.20)', lightRadius: '58% 50%' },
  pedreria: { lightX: '68%', lightY: '12%', lightColor: 'rgba(230,210,160,0.25)', lightRadius: '65% 48%' },
  cortes: { lightX: '55%', lightY: '18%', lightColor: 'rgba(190,170,140,0.20)', lightRadius: '52% 48%' },
  'mesh-negra': { lightX: '50%', lightY: '12%', lightColor: 'rgba(170,185,200,0.18)', lightRadius: '58% 50%' },
}


/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ La compuerta â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

const ordinalOf = (order: number) => String(order).padStart(2, '0')

/** Â¿EstÃ¡ autorizada la publicaciÃ³n de esta prenda en este instante y en este modo? */
export function isReleased(garment: Garment, now: number, mode: ReverenzaMode): boolean {
  const at = garment.revealAt ? Date.parse(garment.revealAt) : null
  return resolveRevealInMode(at, now, mode).state === 'revealed'
}

/**
 * Las ocho unidades narrativas, en orden. SIEMPRE ocho: una prenda sin publicar no desaparece de la
 * secuencia, se convierte en un hueco. La geometrÃ­a del timeline no depende de cuÃ¡ntas estÃ©n abiertas.
 */
export function cinemaUnits(now: number, mode: ReverenzaMode): CinemaUnit[] {
  return COLLECTION.map((g, i): CinemaUnit => {
    const numeral = g.presentation.plate?.numeral ?? ROMAN[i]
    if (!isReleased(g, now, mode)) {
      const at = g.revealAt ? Date.parse(g.revealAt) : null
      return {
        released: false,
        slot: `prenda-${ordinalOf(g.order)}`,
        order: g.order,
        ordinal: ordinalOf(g.order),
        numeral,
        teaser: g.teaser,
        revealAtMs: at,
        state: at === null ? 'soon' : 'countdown',
      }
    }
    return {
      released: true,
      id: g.id,
      order: g.order,
      ordinal: ordinalOf(g.order),
      numeral,
      name: g.name,
      color: COLOR_EN[g.id] ?? '',
      layout: g.presentation.layout,
      theme: g.theme,
      chapter: CHAPTERS[g.id] ?? SEALED_CHAPTER,
      views: {
        front: { src: g.views.front.src, width: g.views.front.width, height: g.views.front.height },
        back: { src: g.views.back.src, width: g.views.back.width, height: g.views.back.height },
      },
      art: ART_SRC[g.id] ?? null,
    }
  })
}

/** Las prendas publicadas, con el objeto completo de ficha (para construir la lÃ¡mina editorial). */
export function releasedGarments(now: number, mode: ReverenzaMode): Garment[] {
  return COLLECTION.filter((g) => isReleased(g, now, mode))
}

/**
 * Manifiesto del despliegue (`release.json`). Solo enumera lo YA publicado: el cliente lo consulta
 * cuando su contador llega a cero para saber si el despliegue programado ya trajo la pieza.
 */
export function releaseManifest(now: number, mode: ReverenzaMode) {
  return {
    builtAt: new Date(now).toISOString(),
    mode,
    total: COLLECTION_TOTAL,
    releasedOrders: releasedGarments(now, mode).map((g) => g.order),
  }
}

