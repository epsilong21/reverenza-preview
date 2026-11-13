'use client'
import Image from 'next/image'
import { useEffect, useRef, type CSSProperties } from 'react'
import { garments } from '@/data/garments'
import { getGsap } from '@/lib/gsap'
import { useInView } from './useInView'
import styles from './ExperimentA.module.css'

const A = '/reverenza/assets'
const SHIRT = { src: `${A}/blake-ancient/back-trim.webp`, w: 1288, h: 1370 }
// Índice: la misma lógica para ambas prendas = la camiseta completa (vista posterior). Nunca recortes de estampa.
const CRUCI = { src: `${A}/crucifixion/back-trim.webp`, w: 1288, h: 1354 }
/**
 * Caja de la estampa completa dentro de `back-trim` (fracción 0–1), solo para la toma cerrada.
 * Incluye «MNFSTO», la obra, «1794» y el pie, sin cortar ninguna letra. Se mide sobre el propio mockup.
 */
const BOX = { x: 0.2096, y: 0.0985, w: 0.5901, h: 0.7453 }
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const REVEALED = ['blake-ancient', 'crucifixion']
const SCRUB = '(prefers-reduced-motion: no-preference) and (min-height: 561px)'

/**
 * EXPERIMENTO A — «Entrar en la obra». Una sola cámara sobre Blake Ancient (espalda):
 * 1 objeto completo → 2 acercamiento (la tipografía cede, la luz se concentra en la estampa) →
 * 3 la tela se apaga alrededor de la estampa completa (misma imagen, máscara sobre su caja real; sin recortar letras) →
 * 4 la cámara se retira: la tela vuelve (la máscara se anula) y la camiseta ENTERA viaja a su casilla del índice, donde
 *   Blake y Crucifixion se muestran con la misma lógica (camiseta completa, vista posterior).
 */
export function ExperimentA({ onProgress }: { onProgress: (p: number) => void }) {
  const root = useRef<HTMLElement>(null)
  const live = useInView(root)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add(SCRUB, () => {
      el.dataset.scrub = 'true'
      const q = gsap.utils.selector(el)
      const stage = q('[data-stage]')[0] as HTMLElement
      const cam = q('[data-cam]')[0] as HTMLElement
      const slot = q('[data-slot="0"] [data-win]')[0] as HTMLElement
      const mobile = () => window.innerWidth < 900

      /** Geometría de las dos tomas (se recalcula en cada refresh). */
      const geo = () => {
        const sw = stage.clientWidth
        const sh = stage.clientHeight
        const W = cam.offsetWidth
        const H = cam.offsetHeight
        const dw = BOX.w * W
        const dh = BOX.h * H
        const off = { x: (BOX.x + BOX.w / 2 - 0.5) * W, y: (BOX.y + BOX.h / 2 - 0.5) * H }
        // Toma cerrada: la obra llena el encuadre sin pasar de ~1,05× su resolución nativa.
        const m = mobile()
        const s = Math.min(((m ? 0.5 : 0.8) * sh) / dh, ((m ? 0.92 : 0.46) * sw) / dw, (SHIRT.w * 1.05) / W)
        const tx = m ? sw / 2 : sw * 0.36
        const ty = m ? sh * 0.4 : sh / 2
        // Toma final: la PRENDA ENTERA (sin máscara) encaja en su casilla del índice; el centro de la camiseta coincide con el de la casilla.
        const a = stage.getBoundingClientRect()
        const b = slot.getBoundingClientRect()
        const s2 = Math.min(b.width / W, b.height / H)
        return {
          s,
          x: tx - sw / 2 - off.x * s,
          y: ty - sh / 2 - off.y * s,
          s2,
          x2: b.left - a.left + b.width / 2 - sw / 2,
          y2: b.top - a.top + b.height / 2 - sh / 2,
          wordY: -(sh / 2 - sh * (m ? 0.27 : 0.2)),
        }
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => onProgress(self.progress),
        },
      })
      // Una sola imagen de principio a fin (sin empalme entre archivos): la cámara se acerca a la estampa y la tela se apaga a su alrededor.
      // 1 · objeto completo (0–.04) → 2 · acercamiento (.04–.34) → 3 · la tela cede, queda la obra (.28–.46) → 4 · la cámara se retira a la colección (.62–.86)
      tl.to(cam, { scale: () => geo().s, x: () => geo().x, y: () => geo().y, duration: 0.3, ease: 'sine.inOut' }, 0.04)
        .to(q('[data-word]'), { scale: 1.5, opacity: 0, duration: 0.26, ease: 'power1.in' }, 0.04)
        .fromTo(q('[data-light]'), { opacity: 0.35, scale: 0.7 }, { opacity: 1, scale: 1.2, duration: 0.3 }, 0.04)
        .to(q('[data-meta]'), { opacity: 0, duration: 0.08 }, 0.06)
        .to(q('[data-shirt]'), { '--m': 1, duration: 0.2, ease: 'sine.inOut' }, 0.26)
        .to(cam, { scale: () => geo().s * 1.04, duration: 0.2 }, 0.34)
        .fromTo(q('[data-notes] > *'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06, stagger: 0.025 }, 0.44)
        .to(q('[data-notes] > *'), { opacity: 0, duration: 0.05, stagger: 0.01 }, 0.58)
        .to(q('[data-shirt]'), { '--m': 0, duration: 0.07, ease: 'sine.inOut' }, 0.58) // la tela vuelve: la cámara se retira y la prenda reaparece entera
        .to(cam, { scale: () => geo().s2, x: () => geo().x2, y: () => geo().y2, duration: 0.24, ease: 'sine.inOut' }, 0.62)
        .to(q('[data-light]'), { opacity: 0.45, scale: 1.6, duration: 0.24 }, 0.62)
        .to(q('[data-word]'), { opacity: 1, scale: 0.4, y: () => geo().wordY, duration: 0.2, ease: 'power2.out' }, 0.64)
        .fromTo(q('[data-slot="0"] [data-win]'), { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.74) // la casilla aparece cuando la camiseta ya casi llega: no se ve vacía mientras la cámara aún está cerca
        .fromTo(
          q('[data-slot]:not([data-slot="0"]) [data-win]'),
          { opacity: 0, clipPath: 'inset(100% 0 0 0)' },
          { opacity: 1, clipPath: 'inset(0% 0 0 0)', duration: 0.09, stagger: 0.01 },
          0.68,
        )
        .fromTo(q('[data-cap]'), { opacity: 0 }, { opacity: 1, duration: 0.07, stagger: 0.008 }, 0.76)
        .fromTo(q('[data-closing]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.07 }, 0.82)
        .set({}, {}, 1)
      return () => {
        delete el.dataset.scrub
      }
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [onProgress])

  return (
    <section ref={root} className={styles.root} data-live={live} aria-label="Experimento A: Entrar en la obra">
      <div className={styles.stage} data-stage>
        <span className={styles.light} data-light aria-hidden="true" />
        <p className={styles.meta} data-meta>
          <span>MNFSTO — ART DEPT</span>
          <span>Blake Ancient · vista posterior</span>
        </p>
        <div className={styles.wordWrap}>
          <h2 className={styles.word} data-word>
            REVERENZA
          </h2>
        </div>

        <div className={styles.cam} data-cam style={{ '--ar': SHIRT.h / SHIRT.w } as CSSProperties}>
          <Image
            className={styles.shirt}
            data-shirt
            src={SHIRT.src}
            width={SHIRT.w}
            height={SHIRT.h}
            priority
            draggable={false}
            alt="Camiseta Blake Ancient, vista posterior con la obra «Ancient of Days» de William Blake (mockup provisional)"
          />
        </div>

        <div className={styles.notes} data-notes>
          <p className={styles.kicker}>Lámina I · Obra trasera</p>
          <p className={styles.title}>
            <em>Ancient of Days</em>
          </p>
          <p className={styles.line}>William Blake · 1794</p>
          <p className={styles.line}>Estampado de 41 cm sobre Candem negro lavado.</p>
        </div>

        <div className={styles.indexWrap}>
          <p className={styles.closing} data-closing>
            Ocho láminas. <em>Dos a la vista.</em>
          </p>
          <ol className={styles.index} aria-label="Índice de láminas">
            {garments.map((g, i) => {
              const rev = REVEALED.includes(g.id)
              return (
                <li key={g.id} data-slot={i} className={styles.slot} data-rev={rev}>
                  <figure className={styles.win} data-win>
                    {i === 0 && <Image className={styles.slotImg} src={SHIRT.src} width={SHIRT.w} height={SHIRT.h} alt="" draggable={false} />}
                    {i === 1 && <Image className={styles.slotImg} src={CRUCI.src} width={CRUCI.w} height={CRUCI.h} alt="" draggable={false} />}
                  </figure>
                  <p className={styles.cap} data-cap>
                    <b>{ROMAN[i]}</b>
                    <span>{rev ? g.name : 'Sellada'}</span>
                  </p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
