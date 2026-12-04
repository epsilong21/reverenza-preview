/**
 * REVERENZA — configuración CENTRAL de las 8 prendas. Añadir una prenda/colección = añadir un objeto.
 * Fuente: references/FICHA TÉCNICA REVERENZA.pdf (8 fichas). Ver docs/reverenza-fichas.md.
 *
 * ⚠ FECHAS DE DEMOSTRACIÓN: no son oficiales (marcadas // DEMO). Sustituir antes de publicar.
 * ⚠ IMÁGENES = mockups del PDF (material PROVISIONAL, no fotografía final). Ver scripts/extract-reverenza.mjs.
 * ⚠ `plannedUnits` es producción PLANIFICADA, no stock en venta. `internal.*` NO se muestra en la web.
 */
import { withBase } from '@/lib/publicPath'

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
  /** Detalles reales de la ficha (V2.3): uno por cara, visibles solo mientras esa cara está a la vista. */
  details?: { front?: PlateDetail; back?: PlateDetail }
  /** Variante de coreografía. Sin definir = lámina estándar (Blake, Head of Christ). */
  variant?: 'fragment'
  callouts: { front: Callout[]; back: Callout[] }
}

/** Detalle real extraído de la ficha (public/reverenza/assets/<prenda>/detail-*.webp). */
export interface PlateDetail {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  /** Ancho en cqi del escenario (escritorio). */
  size: number
}

/** Imagen de detalle de la ficha, con pie fiel a lo que muestra (sin inventar). */
export interface GalleryImage extends GarmentImage {
  alt: string
  caption: string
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
  fit: 'Oversize' | 'Regular' | 'Mesh' | 'Tanktop'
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
  /** Notas internas. Todo lo que contenga este módulo viaja en el bundle público: no guardar aquí precios ni datos sin aprobación. */
  internal?: { note?: string }
  /** ISO 8601 con zona horaria. null = fecha por confirmar ("Próximamente"). */
  revealAt: string | null
  theme: { bg: string; fg: string; accent: string }
  presentation: { layout: RoomLayout; effect: RevealEffect; plate?: PlateSpec }
  /** Datos de la ficha que la marca debe confirmar (se muestran como «por confirmar», nunca se resuelven por suposición). */
  pending?: string[]
  /** Imágenes de la propia ficha (insumos y estampas, public/reverenza/assets/<prenda>/detail-*.webp) para la presentación sencilla. */
  gallery?: GalleryImage[]
  /** Mockup dedicado del aplique de cuero (pendiente de entrega por la marca; la imagen de ficha ya se muestra en la galería). */
  aplique?: GarmentImage & { alt: string }
  /** Prenda sin imágenes: se muestra un placeholder hasta que la marca entregue los recursos. */
  imagesPending?: true
  /** Enlace comercial opcional (no hay ninguno confirmado). */
  href?: string
}

/** Vistas del lote V2.3 (public/reverenza/assets): recortes ajustados al contenido, WebP. La silueta sigue siendo la anterior. */
const assetViews = (slug: string, f: [number, number], b: [number, number]) => ({
  front: { src: `/reverenza/assets/${slug}/front-trim.webp`, width: f[0], height: f[1] },
  back: { src: `/reverenza/assets/${slug}/back-trim.webp`, width: b[0], height: b[1] },
  silhouette: `/reverenza/${slug}-silhouette.webp`,
})

const imgs = (slug: string, f: [number, number], b: [number, number]) => ({
  front: { src: `/reverenza/${slug}-front.webp`, width: f[0], height: f[1] },
  back: { src: `/reverenza/${slug}-back.webp`, width: b[0], height: b[1] },
  silhouette: `/reverenza/${slug}-silhouette.webp`,
})

export const COLLECTION_NAME = 'REVERENZA'
export const BRAND = 'MNFSTO — ART DEPT'

export const garments: Garment[] = withBase([
  {
    id: 'blake-ancient',
    order: 1,
    sheetName: 'CAMISETA OVERSIZE BLAKE ANCIENT',
    name: 'Blake Ancient',
    type: 'Camiseta Oversize',
    fit: 'Oversize',
    teaser: 'Prenda 01',
    fabric: { name: 'Candem', color: '#242625' },
    views: assetViews('blake-ancient', [1288, 1342], [1288, 1370]),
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
    internal: { note: 'La ficha trae un precio unitario para esta prenda: NO se guarda en este módulo porque viajaría en el bundle público (ver docs/reverenza-fichas.md).' },
    revealAt: '2026-11-01T00:00:00Z', // DEMO (pasada → revelada)
    theme: { bg: '#d8c9a4', fg: '#14100a', accent: '#8a6410' },
    presentation: {
      layout: 'center',
      effect: 'aperture',
      plate: {
        numeral: 'I',
        caption: 'Blake · Ancient of Days · 1794',
        details: {
          front: { src: '/reverenza/assets/blake-ancient/detail-03-label-streetwear-tag.webp', width: 800, height: 480, size: 15, alt: 'Parche delantero negro de Blake Ancient (imagen de la ficha técnica)', caption: 'Parche delantero' },
          back: { src: '/reverenza/assets/blake-ancient/detail-02-print-back.webp', width: 534, height: 718, size: 14, alt: 'Obra trasera de Blake Ancient: Ancient of Days (recorte de la ficha técnica)', caption: 'Obra trasera · 41 cm' },
        },
        callouts: {
          front: [
            { x: 50, y: 27, side: 'left', label: 'MNFSTO · Reverenza Collezione, sólido en semialta' },
            { x: 93, y: 34, side: 'right', label: 'Manga: MSTO (6 cm)' },
            { x: 30, y: 86, side: 'left', label: 'Marquilla delantera (parche)' },
          ],
          back: [
            { x: 50, y: 9.5, side: 'right', label: 'Aplique en cuero negro' },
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
    views: assetViews('crucifixion', [1280, 1380], [1288, 1354]),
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
    presentation: {
      layout: 'right',
      effect: 'curtain',
      plate: {
        numeral: 'II',
        variant: 'fragment',
        caption: 'Crucifixion · Francis Bacon · 1933 (texto de la estampa)',
        details: {
          front: { src: '/reverenza/assets/crucifixion/detail-01-print-front.webp', width: 692, height: 818, size: 13, alt: 'Estampado delantero de Crucifixion (recorte de la ficha técnica)', caption: 'Estampado delantero' },
          back: { src: '/reverenza/assets/crucifixion/detail-04-label-leather-patch.webp', width: 800, height: 533, size: 17, alt: 'Aplique de cuero negro trasero de Crucifixion (imagen de la ficha técnica)', caption: 'Aplique en cuero trasero' },
        },
        callouts: {
          front: [
            { x: 50, y: 6, side: 'right', label: 'Marquilla delantera negra (parche)' },
            { x: 50, y: 45, side: 'left', label: 'Texto degradé en semialta; resto en plano' },
            { x: 99, y: 48, side: 'right', label: 'Manga: MSTO (6 cm)' },
          ],
          back: [
            { x: 50, y: 10, side: 'right', label: 'Aplique en cuero negro' },
            { x: 50, y: 36, side: 'left', label: 'Obra en plano' },
            { x: 69, y: 54, side: 'right', label: 'Números en desgastado' },
            { x: 70, y: 85, side: 'right', label: 'Texto negro sólido en semialta' },
          ],
        },
      },
    },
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
    views: assetViews('saint-peter', [1252, 1380], [1271, 1380]),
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
    pending: ['Color del aplique de cuero: la ficha indica negro en los detalles y vainilla en los insumos.'],
    revealAt: '2026-11-15T19:00:00Z', // DEMO
    theme: { bg: '#bfc3c2', fg: '#0e1112', accent: '#4a5558' },
    gallery: [
      { src: '/reverenza/assets/saint-peter/detail-02-print-front-art.webp', width: 1190, height: 1241, caption: 'Obra delantera (tono sobre tono)', alt: 'Obra delantera de Saint Peter: manos, de la pintura de Ribera (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/saint-peter/detail-03-print-back-text.webp', width: 1078, height: 318, caption: 'Texto trasero', alt: 'Texto trasero de Saint Peter: Penitent Saint Peter, Jusepe de Ribera (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/saint-peter/detail-04-label-leather-patch.webp', width: 800, height: 533, caption: 'Aplique de cuero', alt: 'Aplique de cuero MANIFESTO Art Dept. de Saint Peter (imagen de la ficha técnica)' },
    ],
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
    views: assetViews('madonna', [1218, 1380], [1270, 1380]),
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
    gallery: [
      { src: '/reverenza/assets/madonna/detail-02-print-back.webp', width: 1060, height: 1331, caption: 'Obra trasera · Dalí, La Madonna de Port Lligat', alt: 'Obra trasera de Madonna (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/madonna/detail-01-print-front.webp', width: 938, height: 524, caption: 'Estampado delantero', alt: 'Estampado delantero de Madonna: MANIFESTO con figuras en espejo (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/madonna/detail-03-label-leather-patch.webp', width: 800, height: 534, caption: 'Aplique de cuero', alt: 'Aplique de cuero MANIFESTO Art Dept. de Madonna (imagen de la ficha técnica)' },
    ],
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
    views: assetViews('pedreria', [1277, 1380], [1238, 1380]),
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
    gallery: [
      { src: '/reverenza/assets/pedreria/detail-02-print-back.webp', width: 1016, height: 1010, caption: 'Estampado trasero · pedrería', alt: 'Estampado trasero de Pedrería: MNF/STO en pedrería (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/pedreria/detail-01-print-front.webp', width: 494, height: 450, caption: 'Estampado delantero', alt: 'Estampado delantero de Pedrería: MNF/STO (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/pedreria/detail-04-label-leather-patch.webp', width: 800, height: 533, caption: 'Aplique de cuero', alt: 'Aplique de cuero MANIFESTO Art Dept. de Pedrería (imagen de la ficha técnica)' },
    ],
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
    views: assetViews('cortes', [1288, 993], [1288, 972]),
    print: {
      front: 'Texto gris en semialta.',
      back: 'Texto gris en semialta.',
      sleeve: false,
    },
    details: ['Marquilla principal', 'Aplique en cuero vainilla', 'Instrucciones de lavado', 'Costuras premium', 'Suavizado'],
    plannedUnits: 110,
    revealAt: null, // fecha por confirmar → "Próximamente"
    theme: { bg: '#2a2522', fg: '#e6dfd3', accent: '#cbbba5' },
    gallery: [
      { src: '/reverenza/assets/cortes/detail-02-print-back.webp', width: 1008, height: 278, caption: 'Texto trasero', alt: 'Texto trasero de Cortes: REVERENZA, MSTO since 2021 (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/cortes/detail-01-print-front.webp', width: 554, height: 176, caption: 'Texto delantero', alt: 'Texto delantero de Cortes: MANIFESTO Art dept. (recorte de la ficha técnica)' },
      { src: '/reverenza/assets/cortes/detail-03-label-leather-patch.webp', width: 800, height: 534, caption: 'Aplique de cuero', alt: 'Aplique de cuero MANIFESTO Art Dept. de Cortes (imagen de la ficha técnica)' },
    ],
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
    views: assetViews('mesh-negra', [1112, 1380], [959, 1148]),
    print: { front: 'Texto sólido en semialta.', sleeve: false },
    details: ['Marquilla principal', 'Rubber en goma', 'Instrucciones de lavado', 'Costuras premium'],
    plannedUnits: 110,
    revealAt: null, // fecha por confirmar
    theme: { bg: '#e4dfd5', fg: '#0b0a09', accent: '#2b2b2b' },
    gallery: [
      { src: '/reverenza/assets/mesh-negra/detail-01-label-rubber-patch.webp', width: 800, height: 533, caption: 'Rubber en goma', alt: 'Rubber en goma negro MANIFESTO de Mesh negra (imagen de la ficha técnica)' },
    ],
    presentation: { layout: 'right', effect: 'diagonal' },
  },
  {
    id: 'tanktop-negro',
    order: 9,
    sheetName: 'TANKTOP NEGRO FEMENINO',
    name: 'Tanktop Negro',
    type: 'Tanktop femenino',
    fit: 'Tanktop',
    teaser: 'Prenda 09',
    fabric: { name: 'Por confirmar', color: '#0a0a0a' },
    views: { front: { src: '', width: 0, height: 0 }, back: { src: '', width: 0, height: 0 }, silhouette: '' },
    imagesPending: true,
    print: { front: 'Por confirmar.', sleeve: false },
    details: ['Por confirmar por la marca'],
    plannedUnits: 0,
    revealAt: null,
    theme: { bg: '#121212', fg: '#ece6d8', accent: '#3a3a3a' },
    pending: ['Mockup, ficha técnica e imágenes pendientes de entrega por la marca.'],
    presentation: { layout: 'center', effect: 'curtain' },
  },
])

export const garmentById = (id: string) => garments.find((g) => g.id === id)

/**
 * Las prendas ANUNCIADAS de REVERENZA: ocho. `garments` lleva además inventario interno sin
 * imágenes (`imagesPending`), que no se publica. Antes cada componente derivaba el total de
 * `garments.length` y la interfaz decía «nueve» y numeraba «/ 09»: ese era el defecto de
 * continuidad. El denominador sale de aquí, y solo de aquí.
 */
export const officialGarments = garments.filter((x) => !x.imagesPending && x.order <= 8)
export const OFFICIAL_TOTAL = officialGarments.length
