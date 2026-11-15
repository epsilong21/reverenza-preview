import { IS_PRESENTATION } from '@/lib/mode'
/**
 * HEAD OF CHRIST V1.6 — «La imagen y su ausencia». Contenido y geometría (datos, sin presentación).
 *
 * Reglas de procedencia (brief V1.6): NO se afirma nada que la ficha o la propia estampa no digan.
 *  - La estampa trasera lleva escrito «Guido Reni», «Head of Christ Crowned with Thorns» y «1640»; el frente, «MANIFESTO 1640»
 *    y «Guido Reni · Head of Christ Crowned with Thorns». Aquí se citan como TEXTO DE LA ESTAMPA, nunca como dato histórico:
 *    no se interpreta «1640» como fecha, ni se atribuye la obra, ni se explica su significado.
 *  - Datos de prenda: `src/data/garments.ts` + `docs/reverenza-fichas.md`.
 *  - Los textos editoriales (kicker, frases de la Lectura) son PROPUESTA provisional, no copy aprobado.
 */
const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const A = `${BP}/reverenza/assets/head-of-christ`

export type Face = 'front' | 'back'

export interface FaceImage {
  src: string
  width: number
  height: number
  alt: string
}

/** Recortes ajustados al contenido (mismo origen que Crucifixion): la geometría de abajo se midió sobre ellos. */
export const FACES: Record<Face, FaceImage> = {
  front: {
    src: `${A}/front-trim.webp`,
    width: 1288,
    height: 1368,
    alt: 'Camiseta Head of Christ negra, vista frontal: dos estampados pequeños en el pecho y MSTO en la manga (mockup provisional de la ficha técnica)',
  },
  back: {
    src: `${A}/back-trim.webp`,
    width: 1288,
    height: 1347,
    alt: 'Camiseta Head of Christ negra, vista trasera con un óvalo gris que contiene una cabeza coronada de espinas, el texto «Guido Reni» y «1640» (mockup provisional de la ficha técnica)',
  },
}

/** Acercamientos reales de la ficha (a ≤ 100 % de su tamaño nativo: no se amplían). */
export const DETAIL = {
  leather: {
    src: `${A}/detail-04-label-leather-patch.webp`,
    width: 800,
    height: 533,
    alt: 'Aplique de cuero negro con el texto «MANIFESTO Art Dept.» (imagen de la ficha técnica)',
  },
  tag: {
    src: `${A}/detail-05-label-streetwear-tag.webp`,
    width: 800,
    height: 480,
    alt: 'Marquilla «Stylish streetwear by MANIFESTO» (imagen de la ficha técnica)',
  },
  chest1: {
    src: `${A}/detail-01-print-front-manifesto-1640.webp`,
    width: 238,
    height: 136,
    alt: 'Estampado frontal con el texto «MANIFESTO 1640» (recorte de la ficha técnica)',
  },
  chest2: {
    src: `${A}/detail-02-print-front-guido-reni.webp`,
    width: 494,
    height: 250,
    alt: 'Estampado frontal con el texto «Guido Reni, Head of Christ Crowned with Thorns» (recorte de la ficha técnica)',
  },
} as const

/**
 * Ventana de lectura: recorte de la espalda alrededor del óvalo. Fracciones de `FACES.back` (1288×1347).
 * Medido sobre la imagen: óvalo gris ≈ centro (50 %, 49 %), 54 % × 64 % del recorte.
 */
export const CROP = { x: 0.17, y: 0.095, w: 0.66, h: 0.78 } as const
export const WINDOW_ASPECT = (CROP.w * FACES.back.width) / (CROP.h * FACES.back.height) // ≈ 0,809

/** Óvalo de la estampa en coordenadas de la ventana (0–1). */
export const OVAL = { cx: 0.5, cy: 0.506, rx: 0.4, ry: 0.41 } as const

/** Foco inicial de la luz (el rostro), en coordenadas de la ventana. */
export const HOME = { x: 0.43, y: 0.4, rx: 0.15, ry: 0.17 } as const

export interface Fragment {
  id: string
  /** Etiqueta corta del control. */
  label: string
  /** Lo que se ve, descrito sin interpretar (o cita literal de la estampa). */
  note: string
  /** Centro y semiejes de la luz, en coordenadas de la ventana. */
  x: number
  y: number
  rx: number
  ry: number
  /** Escala de cámara al acercarse. */
  zoom: number
}

export const FRAGMENTS: readonly Fragment[] = [
  { id: 'nombre', label: 'Guido Reni', note: 'Texto rojo en la parte alta de la estampa: «Guido Reni».', x: 0.5, y: 0.075, rx: 0.4, ry: 0.085, zoom: 1.5 },
  { id: 'corona', label: 'Corona', note: 'La corona de espinas que rodea la cabeza, en gris sobre el óvalo.', x: 0.47, y: 0.2, rx: 0.34, ry: 0.17, zoom: 1.5 },
  { id: 'rostro', label: 'Rostro', note: 'El rostro de la imagen, de grano grueso, con la mirada hacia arriba.', x: 0.43, y: 0.42, rx: 0.24, ry: 0.25, zoom: 1.5 },
  { id: 'inscripcion', label: '1640', note: 'Texto de la estampa: «1640» y «Head of Christ Crowned with Thorns».', x: 0.5, y: 0.8, rx: 0.34, ry: 0.15, zoom: 1.5 },
]

/** Regreso a la colección: la sala de Head of Christ dentro del flujo experimental (sin integración automática). */
/** En modo presentación la landing vive en `/`; en modo programado, en el flujo experimental. Siempre se vuelve a la lámina de la prenda. */
export const BACK_TO_COLLECTION = IS_PRESENTATION ? '/#prenda-head-of-christ' : '/motion-lab/reverenza-flow#prenda-head-of-christ'
