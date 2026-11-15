/**
 * HEAD OF CHRIST V1.6 — motor de «La luz». Canvas 2D, sin dependencias, sin React.
 *
 * Idea: la espalda REAL de la prenda se muestra oscurecida (la imagen ausente); este motor dibuja encima, con los
 * píxeles originales sin retocar, SOLO las zonas que la luz toca. Para no deformar ni inventar nada:
 *   1. un mapa de luz `L` (solo alfa) acumula óvalos suaves («estampas» de luz) que se apagan con el tiempo;
 *   2. el resultado `D` = `L` ∩ imagen original (composición `source-in`): el color y el grano son los de la prenda.
 * Además hay una HUELLA tenue de las celdas ya visitadas (la imagen «recuerda» por dónde pasó la luz) y un contador de
 * cobertura sobre el óvalo de la estampa. Al cubrirlo casi todo, la luz se queda encendida.
 *
 * Reposo: el bucle `requestAnimationFrame` solo corre mientras hay algo que animar y la ventana es visible.
 * Movimiento reducido: sin apagado gradual (la luz persiste hasta «Volver a la sombra») y sin deriva de sugerencia.
 */
export interface Lamp {
  x: number
  y: number
  rx: number
  ry: number
}

export interface EngineOptions {
  canvas: HTMLCanvasElement
  img: HTMLImageElement
  /** Recorte de la imagen mostrado en la ventana (fracciones 0–1 de la imagen). */
  crop: { x: number; y: number; w: number; h: number }
  /** Óvalo de la estampa en coordenadas de la ventana: define qué celdas cuentan para la cobertura. */
  oval: { cx: number; cy: number; rx: number; ry: number }
  home: Lamp
  reduced: boolean
  /** Sobremuestreo del lienzo respecto al tamaño CSS (la cámara acerca hasta ×1,5 sin perder nitidez). */
  boost: number
  onCoverage: (pct: number) => void
  onHold: (hold: boolean) => void
  /** Posición suavizada de la luz en cada fotograma (para el halo y el aro, que viven en el DOM). */
  onLamp: (lamp: Lamp, on: boolean) => void
}

const GX = 16
const GY = 20
const STAMP_LIFE = 1900 // ms que tarda en apagarse el rastro de la luz
const MEMORY_ALPHA = 0.11 // brillo de la huella de celdas visitadas
const IDLE_ALPHA = 0.45 // la deriva de sugerencia solo insinúa: no enciende el rostro del todo
const HOLD_TAU = 380 // ms: la imagen completa se enciende despacio (la recompensa se nota)
/** % de cobertura del óvalo a partir del cual la luz se queda encendida (V1.6.1: 90 → 68; no hace falta barrer cada zona). */
export const COMPLETE_AT = 68

export class LightEngine {
  private o: EngineOptions
  private d: CanvasRenderingContext2D
  private l: HTMLCanvasElement
  private lc: CanvasRenderingContext2D
  private sprite: HTMLCanvasElement
  private w = 0
  private h = 0
  private lamp: Lamp
  private target: Lamp
  private lampOn = false
  private idle: boolean
  private visible = true
  private stamps: { x: number; y: number; rx: number; ry: number; t: number }[] = []
  private last = { x: -9, y: -9 }
  private lastStampT = 0
  private holdAmt = 0
  private holdTarget = 0
  private visited = new Uint8Array(GX * GY)
  private counted: boolean[] = []
  private totalCells = 0
  private visitedCount = 0
  private pct = 0
  private raf = 0
  private t0 = 0
  private prevT = 0
  private ready = false
  private dead = false
  private persist: HTMLCanvasElement | null = null
  /** La revelación automática ocurre una sola vez: si el visitante apaga la luz, no se vuelve a encender sola. */
  private autoDone = false

  constructor(o: EngineOptions) {
    this.o = o
    const d = o.canvas.getContext('2d')
    if (!d) throw new Error('Canvas 2D no disponible')
    this.d = d
    this.l = document.createElement('canvas')
    this.lc = this.l.getContext('2d') as CanvasRenderingContext2D
    this.sprite = makeSprite()
    this.lamp = { ...o.home }
    this.target = { ...o.home }
    this.idle = !o.reduced
    if (o.reduced) this.persist = document.createElement('canvas')
    // celdas que cuentan: las que caen dentro del óvalo de la estampa
    for (let j = 0; j < GY; j++) {
      for (let i = 0; i < GX; i++) {
        const u = (i + 0.5) / GX
        const v = (j + 0.5) / GY
        const inside = ((u - o.oval.cx) / o.oval.rx) ** 2 + ((v - o.oval.cy) / o.oval.ry) ** 2 <= 1
        this.counted.push(inside)
        if (inside) this.totalCells++
      }
    }
  }

  /** Llamar cuando la imagen ya esté decodificada. */
  imageReady() {
    this.ready = true
    this.resize()
    this.kick()
  }

  resize() {
    const c = this.o.canvas
    const cssW = c.clientWidth
    const cssH = c.clientHeight
    if (!cssW || !cssH) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const scale = Math.min(dpr * this.o.boost, 1280 / cssW)
    this.w = Math.max(1, Math.round(cssW * scale))
    this.h = Math.max(1, Math.round(cssH * scale))
    c.width = this.w
    this.o.canvas.height = this.h
    this.l.width = this.w
    this.l.height = this.h
    if (this.persist) {
      // al redimensionar se pierde el rastro persistente (solo movimiento reducido); la huella de celdas se conserva
      this.persist.width = this.w
      this.persist.height = this.h
    }
    this.kick()
  }

  setVisible(v: boolean) {
    this.visible = v
    if (v) this.kick()
  }

  /** Mueve el objetivo de la luz. `snap`: sin suavizado (saltos de fragmento en movimiento reducido). */
  aim(p: Partial<Lamp>, snap = false) {
    this.target = { ...this.target, ...p }
    if (snap || this.o.reduced) this.lamp = { ...this.target }
    this.kick()
  }

  /** Desplaza el objetivo de la luz (teclado), con el tamaño de luz por defecto. */
  nudge(dx: number, dy: number) {
    const c = (v: number) => Math.min(1, Math.max(0, v))
    this.aim({ x: c(this.target.x + dx), y: c(this.target.y + dy), rx: this.o.home.rx, ry: this.o.home.ry })
  }

  /** La luz está bajo el dedo/ratón/foco (deja rastro) o no (el rastro se apaga). */
  setLampOn(on: boolean) {
    this.lampOn = on
    this.kick()
  }

  /** Primera interacción real: deja de sugerir con la deriva. */
  touched() {
    if (!this.idle) return
    this.idle = false
    this.lampOn = false
    this.kick()
  }

  setHold(hold: boolean) {
    this.holdTarget = hold ? 1 : 0
    if (this.o.reduced) this.holdAmt = this.holdTarget
    this.o.onHold(hold)
    this.kick()
  }

  get hold() {
    return this.holdTarget === 1
  }

  /** Vuelve al estado inicial: sombra, sin huella, luz en su sitio de partida. */
  reset() {
    this.stamps = []
    this.visited.fill(0)
    this.visitedCount = 0
    this.pct = 0
    this.autoDone = false
    this.holdTarget = 0
    this.holdAmt = 0
    this.lampOn = false
    this.idle = !this.o.reduced
    this.lamp = { ...this.o.home }
    this.target = { ...this.o.home }
    this.persist?.getContext('2d')?.clearRect(0, 0, this.w, this.h)
    this.o.onCoverage(0)
    this.o.onHold(false)
    this.t0 = 0
    this.kick()
  }

  destroy() {
    this.dead = true
    cancelAnimationFrame(this.raf)
  }

  // ───────────────────────── bucle ─────────────────────────
  private kick() {
    if (this.dead || !this.ready || !this.visible || this.raf) return
    this.raf = requestAnimationFrame((t) => this.tick(t))
  }

  private tick(now: number) {
    this.raf = 0
    if (this.dead || !this.visible || document.hidden) return
    if (!this.t0) this.t0 = now
    const dt = this.prevT ? Math.min(64, now - this.prevT) : 16
    this.prevT = now
    const reduced = this.o.reduced

    // deriva de sugerencia (solo antes de la primera interacción y sin movimiento reducido)
    if (this.idle) {
      const t = now - this.t0
      this.target = {
        ...this.target,
        // ronda el cabello y el cuello, no el rostro: insinúa que hay luz sin mostrar la imagen
        x: this.o.home.x + 0.07 + 0.1 * Math.sin(t / 1700),
        y: this.o.home.y + 0.22 + 0.09 * Math.sin(t / 1250 + 1.2),
      }
      this.lampOn = true
    }

    // suavizado de la luz hacia su objetivo
    let moving = false
    if (!reduced) {
      const k = 1 - Math.exp(-dt / 78)
      const L = this.lamp
      const T = this.target
      L.x += (T.x - L.x) * k
      L.y += (T.y - L.y) * k
      L.rx += (T.rx - L.rx) * k
      L.ry += (T.ry - L.ry) * k
      moving = Math.abs(T.x - L.x) + Math.abs(T.y - L.y) + Math.abs(T.rx - L.rx) + Math.abs(T.ry - L.ry) > 0.0015
      if (!moving) this.lamp = { ...T }
    }

    this.o.onLamp(this.lamp, this.lampOn)

    // rastro y huella
    if (this.lampOn) this.addStamp(now)

    // luz fija («Iluminar todo»)
    const hd = this.holdTarget - this.holdAmt
    if (Math.abs(hd) > 0.004) this.holdAmt += hd * (1 - Math.exp(-dt / HOLD_TAU))
    else this.holdAmt = this.holdTarget

    this.stamps = this.stamps.filter((s) => now - s.t < STAMP_LIFE)
    this.draw(now)

    const animating = this.lampOn || this.idle || moving || this.stamps.length > 0 || Math.abs(this.holdTarget - this.holdAmt) > 0.004
    if (animating) this.kick()
    else this.prevT = 0
  }

  private addStamp(now: number) {
    const L = this.lamp
    const moved = Math.hypot(L.x - this.last.x, L.y - this.last.y)
    if (moved < Math.min(L.rx, L.ry) * 0.22 && now - this.lastStampT < 90) return
    this.last = { x: L.x, y: L.y }
    this.lastStampT = now
    if (this.o.reduced && this.persist) {
      this.paint(this.persist.getContext('2d') as CanvasRenderingContext2D, L.x, L.y, L.rx, L.ry, 1)
    } else {
      this.stamps.push({ x: L.x, y: L.y, rx: L.rx, ry: L.ry, t: now })
      if (this.stamps.length > 110) this.stamps.shift()
    }
    if (!this.idle) this.mark(L) // la deriva de sugerencia no cuenta como recorrido
  }

  private mark(L: Lamp) {
    let changed = false
    for (let j = 0; j < GY; j++) {
      for (let i = 0; i < GX; i++) {
        const idx = j * GX + i
        if (this.visited[idx]) continue
        const u = (i + 0.5) / GX
        const v = (j + 0.5) / GY
        if (((u - L.x) / (L.rx * 0.7)) ** 2 + ((v - L.y) / (L.ry * 0.7)) ** 2 <= 1) {
          this.visited[idx] = 1
          if (this.counted[idx]) {
            this.visitedCount++
            changed = true
          }
        }
      }
    }
    if (!changed) return
    const pct = Math.min(100, Math.round((this.visitedCount / Math.max(1, this.totalCells)) * 100))
    if (pct !== this.pct) {
      this.pct = pct
      this.o.onCoverage(pct)
      if (pct >= COMPLETE_AT && !this.autoDone) {
        this.autoDone = true
        if (this.holdTarget === 0) this.setHold(true)
      }
    }
  }

  // ───────────────────────── dibujo ─────────────────────────
  private paint(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, alpha: number) {
    ctx.globalAlpha = alpha
    ctx.drawImage(this.sprite, (x - rx) * this.w, (y - ry) * this.h, rx * 2 * this.w, ry * 2 * this.h)
  }

  private draw(now: number) {
    const { lc, d, w, h } = this
    lc.globalCompositeOperation = 'source-over'
    lc.clearRect(0, 0, w, h)
    if (this.persist) {
      lc.globalAlpha = 1
      lc.drawImage(this.persist, 0, 0)
    }
    // huella tenue de lo ya visitado
    const cw = 1 / GX
    const ch = 1 / GY
    for (let j = 0; j < GY; j++) {
      for (let i = 0; i < GX; i++) {
        if (this.visited[j * GX + i]) this.paint(lc, (i + 0.5) * cw, (j + 0.5) * ch, cw * 1.25, ch * 1.25, MEMORY_ALPHA)
      }
    }
    // rastro que se apaga
    for (const s of this.stamps) {
      const a = (1 - (now - s.t) / STAMP_LIFE) ** 1.7
      this.paint(lc, s.x, s.y, s.rx, s.ry, a)
    }
    // la luz actual
    if (this.lampOn) this.paint(lc, this.lamp.x, this.lamp.y, this.lamp.rx, this.lamp.ry, this.idle ? IDLE_ALPHA : 1)
    // luz fija
    if (this.holdAmt > 0.001) {
      lc.globalAlpha = this.holdAmt
      lc.fillStyle = '#fff'
      lc.fillRect(0, 0, w, h)
    }
    lc.globalAlpha = 1

    // resultado: luz ∩ imagen original (color y grano intactos)
    const { img, crop } = this.o
    const iw = img.naturalWidth
    const ih = img.naturalHeight
    d.globalCompositeOperation = 'source-over'
    d.clearRect(0, 0, w, h)
    d.drawImage(this.l, 0, 0)
    d.globalCompositeOperation = 'source-in'
    d.drawImage(img, crop.x * iw, crop.y * ih, crop.w * iw, crop.h * ih, 0, 0, w, h)
    d.globalCompositeOperation = 'source-over'
  }
}

/** Óvalo de luz suave: opaco en el centro y sin borde duro. */
function makeSprite(): HTMLCanvasElement {
  const s = document.createElement('canvas')
  s.width = 192
  s.height = 192
  const c = s.getContext('2d') as CanvasRenderingContext2D
  const g = c.createRadialGradient(96, 96, 0, 96, 96, 96)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.46, 'rgba(255,255,255,0.92)')
  g.addColorStop(0.72, 'rgba(255,255,255,0.4)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 192, 192)
  return s
}
