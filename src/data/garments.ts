/**
 * REVERENZA — configuración CENTRAL de las 8 prendas. Añadir una prenda/colección = añadir un objeto.
 * Fuente: references/FICHA TÉCNICA REVERENZA.pdf (8 fichas). Ver docs/reverenza-fichas.md.
 *
 * ⚠ FECHAS DE DEMOSTRACIÓN: no son oficiales (marcadas // DEMO). Sustituir antes de publicar.
 * ⚠ IMÁGENES = mockups del PDF (material PROVISIONAL, no fotografía final). Ver scripts/extract-reverenza.mjs.
 * ⚠ `plannedUnits` es producción PLANIFICADA, no stock en venta. `internal.*` NO se muestra en la web.
 */
export type RevealEffect = 'aperture' | 'curtain' | 'iris' | 'diagonal'
export type RoomLayout = 'center' | 'left' | 'right'

/** Señalización de un detalle real de la ficha sobre la imagen (x/y en % del encuadre de la prenda). */
export interface Callout {
  x: number
  y: number
  side?: 'left' | 'right'
  label: string
}

/**
 * Dirección V2 "Láminas": la prenda se presenta como una lámina numerada con marco de línea fina,
 * numeral romano, giro frente→espalda y detalles señalados. Las prendas sin `plate` usan la sala V1.
 */
export interface PlateSpec {
  numeral: string
  /** Pie editorial, tomado de lo que la propia estampa dice (no inventar). */
  caption: string
  /** Detalle de estampa (recorte de la ficha) que se muestra al girar. Opcional. */
  art?: GarmentImage
  callouts: { front: Callout[]; back: Callout[] }
}

export interface GarmentImage {
  src: string
  width: number
  height: number
}

export interface Garment {
  id: string
  /** Orden en la secuencia de la página (= orden del PDF). */
  order: number
  /** Nombre de la ficha tal como aparece en el PDF (se conserva, aunque tenga variantes ortográficas). */
  sheetName: string
  /** Nombre para mostrar (normalizado). */
  name: string
  /** Tipo de prenda. */
  type: string
  fit: 'Oversize' | 'Regular' | 'Mesh'
  /** Texto neutro mientras la prenda está oculta. */
  teaser: string
  fabric: { name: string; color: string }
  views: { front: GarmentImage; back: GarmentImage; silhouette: string }
  /** Descripción del estampado, fiel a la ficha. */
  print: { front: string; back?: string; sleeve: boolean }
  /** Detalles de confección (ficha). */
  details: string[]
  /** Producción planificada (NO stock). No se muestra públicamente. */
  plannedUnits: number
  /** Datos internos de la ficha que no deben publicarse sin aprobación. */
  internal?: { unitPriceCOP?: number; note?: string }
  /** ISO 8601 con zona horaria. null = fecha por confirmar ("Próximamente"). */
  revealAt: string | null
  theme: { bg: string; fg: string; accent: string }
  presentation: { layout: RoomLayout; effect: RevealEffect; plate?: PlateSpec }
  /** Enlace comercial opcional (no hay ninguno confirmado). */
  href?: string
}

const imgs = (slug: string, f: [number, number], b: [number, number]) => ({
  front: { src: `/reverenza/${slug}-front.webp`, width: f[0], height: f[1] },
  back: { src: `/reverenza/${slug}-back.webp`, width: b[0], height: b[1] },
  silhouette: `/reverenza/${slug}-silhouette.webp`,
})

export const COLLECTION_NAME = 'REVERENZA'
export const BRAND = 'MNFSTO — ART DEPT'

export const garments: Garment[] = [
  {
    id: 'blake-ancient',
    order: 1,
    sheetName: 'CAMISETA OVERSIZE BLAKE ANCIENT',
    name: 'Blake Ancient',
    type: 'Camiseta Oversize',
    fit: 'Oversize',
    teaser: 'Prenda 01',
    fabric: { name: 'Candem', color: '#242625' },
    views: imgs('blake-ancient', [1162, 1211], [932, 991]),
    print: {
      front: 'Texto sólido en semialta y demás detalles en plano.',
      back: 'Texto sólido en semialta; números y MNFSTO con textura; obra de tacto suave.',
      sleeve: true,
    },
    details: [
      'Marquilla principal',
      'Aplique en cuero negro trasero',
      'Marquilla delantera negra (parche)',
      'Instrucciones de lavado',
      'Costuras premium',
      'Suavizado',
      'Cimbra cuello a hombro',
    ],
    plannedUnits: 110,
    internal: { unitPriceCOP: 90000, note: 'Precio unitario de la ficha (IVA incluido). NO publicar sin aprobación.' },
    revealAt: '2026-11-01T00:00:00Z', // DEMO (pasada → revelada)
    theme: { bg: '#d8c9a4', fg: '#14100a', accent: '#8a6410' },
    presentation: {
      layout: 'center',
      effect: 'aperture',
      plate: {
        numeral: 'I',
        caption: 'Blake · Ancient of Days · 1794',
        art: { src: '/reverenza/blake-ancient-art.webp', width: 534, height: 718 },
        callouts: {
          front: [
            { x: 50, y: 27, side: 'left', label: 'MNFSTO · Reverenza Collezione, sólido en semialta' },
            { x: 93, y: 34, side: 'right', label: 'Manga: MSTO (6 cm)' },
            { x: 19, y: 86, side: 'left', label: 'Marquilla delantera (parche)' },
          ],
          back: [
            { x: 50, y: 6, side: 'right', label: 'Aplique en cuero negro' },
            { x: 50, y: 22, side: 'left', label: 'MNFSTO con textura' },
            { x: 50, y: 48, side: 'right', label: 'Obra · tacto suave (41 cm)' },
            { x: 50, y: 70, side: 'left', label: '1794 · números con textura' },
          ],
        },
      },
    },
  },
  {
    id: 'crucifixion',
    order: 2,
    sheetName: 'CAMISETA OVERSIZE CRUSIFIXIoN', // sic (la ficha escribe "Crusifixion"; la estampa dice "Crucifixion")
    name: 'Crucifixion',
    type: 'Camiseta Oversize',
    fit: 'Oversize',
    teaser: 'Prenda 02',
    fabric: { name: 'Suiza', color: '#d2d1c3' },
    views: imgs('crucifixion', [944, 1018], [980, 1028]),
    print: {
      front: 'Texto degradé en semialta y demás detalles en plano.',
      back: 'Texto negro sólido en semialta; números en desgastado; obra en plano.',
      sleeve: true,
    },
    details: [
      'Marquilla principal',
      'Aplique en cuero negro trasero',
      'Marquilla delantera negra (parche)',
      'Instrucciones de lavado',
      'Costuras premium',
      'Suavizado',
      'Cimbra cuello a hombro',
    ],
    plannedUnits: 120,
    revealAt: '2026-11-05T00:00:00Z', // DEMO (pasada → revelada)
    theme: { bg: '#1b0f0a', fg: '#efe6d3', accent: '#c4561b' },
    presentation: { layout: 'right', effect: 'curtain' },
  },
  {
    id: 'head-of-christ',
    order: 3,
    sheetName: 'CAMISETA OVERSIZE HEAD OF CHRIST',
    name: 'Head of Christ',
    type: 'Camiseta Oversize',
    fit: 'Oversize',
    teaser: 'Prenda 03',
    fabric: { name: 'Suiza', color: '#0b0c10' },
    views: imgs('head-of-christ', [1047, 1113], [1044, 1091]),
    print: {
      front: 'Texto sólido en semialta y demás detalles en plano.',
      back: 'Texto sólido en semialta; texto desgastado; obra en plano.',
      sleeve: true,
    },
    details: [
      'Marquilla principal',
      'Aplique en cuero negro trasero',
      'Marquilla delantera negra (parche)',
      'Instrucciones de lavado',
      'Costuras premium',
      'Suavizado',
      'Cimbra cuello a hombro',
    ],
    plannedUnits: 120,
    revealAt: '2026-11-12T19:00:00Z', // DEMO (≤ 48 h respecto al 10-nov-2026)
    theme: { bg: '#d6d2ca', fg: '#0d0b0b', accent: '#b3141c' },
    presentation: {
      layout: 'left',
      effect: 'iris',
      plate: {
        numeral: 'III',
        caption: 'Guido Reni · Head of Christ Crowned with Thorns · 1640',
        art: { src: '/reverenza/head-of-christ-art.webp', width: 620, height: 784 },
        callouts: {
          front: [
            { x: 30, y: 33, side: 'left', label: 'Manifesto 1640, sólido en semialta' },
            { x: 70, y: 32, side: 'right', label: 'Guido Reni · en plano' },
            { x: 95, y: 49, side: 'right', label: 'Manga: MSTO (6 cm)' },
          ],
          back: [
            { x: 50, y: 6, side: 'right', label: 'Aplique en cuero negro' },
            { x: 50, y: 16, side: 'left', label: 'Guido Reni · texto desgastado' },
            { x: 50, y: 42, side: 'right', label: 'Obra en plano (41 cm)' },
            { x: 50, y: 72, side: 'left', label: '1640 · sólido en semialta' },
          ],
        },
      },
    },
  },
  {
    id: 'saint-peter',
    order: 4,
    sheetName: 'CAMISETA OVERSIZE SAINT PETER',
    name: 'Saint Peter',
    type: 'Camiseta Oversize',
    fit: 'Oversize',
    teaser: 'Prenda 04',
    fabric: { name: 'Suiza', color: '#14181b' },
    views: imgs('saint-peter', [935, 1032], [897, 974]),
    print: {
      front: 'Texto sólido en semialta y demás detalles en plano.',
      back: 'Texto sólido en semialta (con efecto).',
      sleeve: true,
    },
    details: [
      'Marquilla principal',
      'Aplique en cuero trasero', // la ficha dice "negro" en DETALLES y "vainilla" en el pie de INSUMOS (discrepancia, ver docs)
      'Instrucciones de lavado',
      'Costuras premium',
      'Suavizado',
      'Cimbra cuello a hombro',
    ],
    plannedUnits: 110,
    internal: { note: 'Discrepancia en la ficha: aplique de cuero "negro" (detalles) vs "vainilla" (pie de insumos).' },
    revealAt: '2026-11-15T19:00:00Z', // DEMO
    theme: { bg: '#bfc3c2', fg: '#0e1112', accent: '#4a5558' },
    presentation: { layout: 'center', effect: 'diagonal' },
  },
  {
    id: 'madonna',
    order: 5,
    sheetName: 'CAMISETA REGULAR MADONNA',
    name: 'Madonna',
    type: 'Camiseta Regular',
    fit: 'Regular',
    teaser: 'Prenda 05',
    fabric: { name: 'Suiza', color: '#728189' },
    views: imgs('madonna', [926, 1049], [1002, 1090]),
    print: {
      front: 'Texto blanco en semialta; obra de tacto suave.',
      back: 'Texto en semialta; obra de tacto suave.',
      sleeve: true,
    },
    details: [
      'Marquilla principal',
      'Aplique en cuero vainilla',
      'Marquilla delantera vainilla (parche)',
      'Instrucciones de lavado',
      'Costuras premium',
      'Suavizado',
      'Cimbra cuello a hombro',
    ],
    plannedUnits: 110,
    revealAt: '2026-11-19T19:00:00Z', // DEMO
    theme: { bg: '#0e1b2a', fg: '#ece4d0', accent: '#d9a441' },
    presentation: { layout: 'right', effect: 'iris' },
  },
  {
    id: 'pedreria',
    order: 6,
    sheetName: 'CAMISETA REGULAR PEDRERIA',
    name: 'Pedrería',
    type: 'Camiseta Regular',
    fit: 'Regular',
    teaser: 'Prenda 06',
    fabric: { name: 'Suiza', color: '#d9d1be' },
    views: imgs('pedreria', [1162, 1256], [1082, 1205]),
    print: {
      front: 'Texto negro sólido en semialta; texto desgastado en plano.',
      back: 'Texto negro sólido en semialta; texto desgastado con pedrería negra.',
      sleeve: true,
    },
    details: [
      'Marquilla principal',
      'Aplique en cuero negro trasero',
      'Marquilla delantera negra (parche)',
      'Instrucciones de lavado',
      'Costuras premium',
      'Siliconado (suavizado)',
      'Cimbra cuello a hombro',
    ],
    plannedUnits: 110,
    revealAt: '2026-11-24T19:00:00Z', // DEMO
    theme: { bg: '#0d0d0d', fg: '#e9e4d6', accent: '#a7a7a7' },
    presentation: { layout: 'left', effect: 'curtain' },
  },
  {
    id: 'cortes',
    order: 7,
    sheetName: 'camiseta oversize cortes',
    name: 'Cortes',
    type: 'Camiseta Oversize',
    fit: 'Oversize',
    teaser: 'Prenda 07',
    fabric: { name: 'Guadua', color: '#c7c2bb' },
    views: imgs('cortes', [1560, 1202], [1561, 1178]),
    print: {
      front: 'Texto gris en semialta.',
      back: 'Texto gris en semialta.',
      sleeve: false,
    },
    details: ['Marquilla principal', 'Aplique en cuero vainilla', 'Instrucciones de lavado', 'Costuras premium', 'Suavizado'],
    plannedUnits: 110,
    revealAt: null, // fecha por confirmar → "Próximamente"
    theme: { bg: '#2a2522', fg: '#e6dfd3', accent: '#cbbba5' },
    presentation: { layout: 'center', effect: 'aperture' },
  },
  {
    id: 'mesh-negra',
    order: 8,
    sheetName: 'mesh negra femenina',
    name: 'Mesh negra',
    type: 'Mesh femenina',
    fit: 'Mesh',
    teaser: 'Prenda 08',
    fabric: { name: 'Padua', color: '#050505' },
    views: imgs('mesh-negra', [849, 1052], [641, 766]),
    print: { front: 'Texto sólido en semialta.', sleeve: false },
    details: ['Marquilla principal', 'Rubber en goma', 'Instrucciones de lavado', 'Costuras premium'],
    plannedUnits: 110,
    revealAt: null, // fecha por confirmar
    theme: { bg: '#e4dfd5', fg: '#0b0a09', accent: '#2b2b2b' },
    presentation: { layout: 'right', effect: 'diagonal' },
  },
]

export const garmentById = (id: string) => garments.find((g) => g.id === id)
