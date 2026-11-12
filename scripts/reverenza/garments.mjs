// Mapa de la ficha: página y nº de imagen incrustada (orden de dibujo en el PDF) → vista / detalle.
// Los índices salen de la inspección visual de cada página (ver docs/assets-reverenza.md).
export const CANVAS = { w: 1400, h: 1500 }
export const MARGIN = 0.04
export const MAX_UPSCALE = 1.5

const patch = (i, note = 'Aplique/parche de cuero «MANIFESTO Art Dept.» (insumo de la ficha)') => ({ i, role: 'label-leather-patch', note })
const tag = (i) => ({ i, role: 'label-streetwear-tag', note: 'Marquilla «Stylish streetwear by MANIFESTO» (insumo de la ficha)' })

export const GARMENTS = [
  {
    slug: 'blake-ancient', name: 'Blake Ancient', page: 1, front: 0, back: 1,
    details: [
      { i: 5, role: 'print-front', note: 'Estampado delantero (23 cm): «Reverenza Collezione», texto en semialta' },
      { i: 3, role: 'print-back', note: 'Obra trasera (41 cm): Blake, «Ancient of Days», 1794' },
      tag(6),
      patch(7),
    ],
  },
  {
    slug: 'crucifixion', name: 'Crucifixion', page: 2, front: 0, back: 1,
    details: [
      { i: 4, role: 'print-front', note: 'Estampado delantero: obra con 1 9 3 3 y MANIFESTO' },
      { i: 5, role: 'print-back', note: 'Obra trasera (41 cm): Crucifixion, Francis Bacon, 1933' },
      tag(2),
      patch(3),
    ],
  },
  {
    slug: 'head-of-christ', name: 'Head of Christ', page: 3, front: 0, back: 3,
    details: [
      { i: 4, role: 'print-front-manifesto-1640', note: 'Estampado delantero (10 cm): MANIFESTO 1640' },
      { i: 5, role: 'print-front-guido-reni', note: 'Estampado delantero (10 cm): Guido Reni, Head of Christ Crowned with Thorns' },
      { i: 6, role: 'print-back', note: 'Obra trasera (41 cm): Guido Reni, 1640' },
      patch(1),
      tag(7),
    ],
  },
  {
    slug: 'saint-peter', name: 'Saint Peter', page: 4, front: 0, back: 2,
    details: [
      { i: 3, role: 'print-front-text', note: 'Texto delantero «MANIFESTO Art dept.»' },
      { i: 5, role: 'print-front-art', note: 'Obra delantera (manos, de la pintura de Ribera), tono sobre tono' },
      { i: 4, role: 'print-back-text', note: 'Texto trasero «Penitent Saint Peter · Jusepe de Ribera · 1521-1652»' },
      patch(1, 'Aplique de cuero «MANIFESTO Art Dept.»; la ficha lo nombra «vainilla» pero la imagen es negra'),
    ],
  },
  {
    slug: 'madonna', name: 'Madonna', page: 5, front: 0, back: 1,
    details: [
      { i: 4, role: 'print-front', note: 'Estampado delantero: MANIFESTO con figuras en espejo' },
      { i: 3, role: 'print-back', note: 'Obra trasera: Salvador Dalí, «La Madonna de Port Lligat», 1904-1989' },
      patch(2),
      tag(5),
    ],
  },
  {
    slug: 'pedreria', name: 'Pedrería', page: 6, front: 2, back: 3,
    details: [
      { i: 6, role: 'print-front', note: 'Estampado delantero: MNF/STO en pedrería, Streetwear Art Dept.' },
      { i: 5, role: 'print-back', note: 'Estampado trasero: MNF/STO en pedrería, Streetwear Art Dept.' },
      tag(0),
      patch(1),
    ],
  },
  {
    slug: 'cortes', name: 'Cortes', page: 7, front: 0, back: 1,
    details: [
      { i: 5, role: 'print-front', note: 'Texto delantero «MANIFESTO Art dept.»' },
      { i: 4, role: 'print-back', note: 'Texto trasero «REVERENZA · MSTO SINCE 2021»' },
      patch(3),
    ],
  },
  {
    slug: 'mesh-negra', name: 'Mesh negra femenina', page: 8, front: 1, back: 0,
    details: [{ i: 3, role: 'label-rubber-patch', note: 'Rubber en goma negro «MANIFESTO» (insumo de la ficha)' }],
  },
]

// Recortes del mockup (fracciones del recorte de cada vista). Resolución limitada por la ficha: no se escalan.
const neckBack = { view: 'back', role: 'crop-neck-back', x: 0.26, y: 0, w: 0.48, h: 0.17, note: 'Recorte del cuello trasero del mockup (aplique/etiqueta); resolución limitada por la ficha' }
const sleeve = { view: 'front', role: 'crop-sleeve', x: 0.78, y: 0.3, w: 0.22, h: 0.3, note: 'Recorte de la manga delantera: estampado MSTO (6 cm); el mockup lo corta en el borde de la imagen' }
const crops = {
  'blake-ancient': [neckBack],
  crucifixion: [neckBack, sleeve],
  'head-of-christ': [neckBack, sleeve],
  'saint-peter': [neckBack],
  madonna: [neckBack],
  pedreria: [neckBack],
}
for (const g of GARMENTS) if (crops[g.slug]) g.crops = crops[g.slug]
