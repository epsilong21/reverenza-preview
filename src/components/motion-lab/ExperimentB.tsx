'use client'
import Image from 'next/image'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getGsap } from '@/lib/gsap'
import { useInView } from './useInView'
import styles from './ExperimentB.module.css'

const A = '/reverenza/assets'
const BLAKE = { src: `${A}/blake-ancient/front-trim.webp`, w: 1288, h: 1342 }
const CRUCI = { src: `${A}/crucifixion/front-trim.webp`, w: 1280, h: 1380 }
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const Q = '(prefers-reduced-motion: no-preference) and (min-height: 561px)'

/**
 * EXPERIMENTO B — «Editorial en movimiento». Un set (muro, suelo, dos prendas, un pilar en primer plano) con
 * profundidad real (CSS 3D, sin WebGL) y una cámara que lo recorre:
 * 1 plano general: Blake en primer término, Crucifixion lejos y apagada ·
 * 2 travelling lateral: un pilar cruza el cuadro (oclusión) y la luz pasa de Blake a Crucifixion, que avanza ·
 * 3 composición conjunta: dos focos, jerarquía Crucifixion > Blake ·
 * 4 la cámara se retira y sube: las prendas quedan como siluetas y la luz se queda en el muro, con REVERENZA I–VIII.
 */
export function ExperimentB({ onProgress }: { onProgress: (p: number) => void }) {
  const root = useRef<HTMLElement>(null)
  const live = useInView(root)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const { gsap, ScrollTrigger } = getGsap()
    const mm = gsap.matchMedia()
    mm.add({ desk: `(min-width: 900px) and ${Q}`, mob: `(max-width: 899px) and ${Q}` }, (ctx) => {
      const mob = !!ctx.conditions?.mob
      el.dataset.scrub = 'true'
      const q = gsap.utils.selector(el)
      const v = () => window.innerWidth / 100
      const h = () => window.innerHeight / 100
      // Posiciones por toma (x en vw; z en px; rotY en grados; b = brillo).
      const P = mob
        ? { b: [{ x: -4, z: 60 }, { x: -26, z: -150 }, { x: -17, z: -110 }], c: [{ x: 28, z: -320 }, { x: 28, z: 30 }, { x: 17, z: 40 }], rig: [0, -28, 0] }
        : { b: [{ x: -10, z: 60 }, { x: -30, z: -160 }, { x: -14, z: -40 }], c: [{ x: 34, z: -320 }, { x: 34, z: 30 }, { x: 30, z: 20 }], rig: [0, -34, -10] }
      const blake = q('[data-obj="blake"]')
      const cruci = q('[data-obj="cruci"]')
      const rig = q('[data-rig]')
      const scene = q('[data-scene]')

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
      const X = (n: number) => () => n * v()
      // 1 → 2 · travelling lateral con oclusión (.10–.50)
      tl.fromTo(rig, { x: X(P.rig[0]), rotationY: 0, z: 0, y: 0, transformOrigin: '50% 50% -300px' }, { x: X(P.rig[1]), rotationY: mob ? -3 : -6, duration: 0.4, ease: 'power2.inOut' }, 0.1)
        .fromTo(blake, { x: X(P.b[0].x), z: P.b[0].z, rotationY: 8, '--b': 1, transformOrigin: '50% 100%' }, { x: X(P.b[1].x), z: P.b[1].z, rotationY: 20, '--b': 0.28, duration: 0.4, ease: 'power2.inOut' }, 0.1)
        .fromTo(cruci, { x: X(P.c[0].x), z: P.c[0].z, rotationY: -16, '--b': 0.3, transformOrigin: '50% 100%' }, { x: X(P.c[1].x), z: P.c[1].z, rotationY: -3, '--b': 1, duration: 0.4, ease: 'power2.inOut' }, 0.1)
        .fromTo(scene, { '--x1': 40, '--r1': 36, '--x2': -80, '--r2': 1 }, { '--x1': 50, '--r1': 34, duration: 0.4, ease: 'power2.inOut' }, 0.1)
        .fromTo(q('[data-pier]'), { x: () => 112 * v() }, { x: () => -52 * v(), duration: 0.26, ease: 'power1.inOut' }, 0.28)
        // 2 → 3 · composición conjunta (.52–.74): dos focos
        .to(rig, { x: X(P.rig[2]), rotationY: mob ? -1 : -3, duration: 0.22, ease: 'power2.inOut' }, 0.52)
        .to(blake, { x: X(P.b[2].x), z: P.b[2].z, rotationY: 12, '--b': 1, duration: 0.22, ease: 'power2.inOut' }, 0.52)
        .to(cruci, { x: X(P.c[2].x), z: P.c[2].z, rotationY: -6, duration: 0.22, ease: 'power2.inOut' }, 0.52)
        .to(scene, { '--x1': mob ? 68 : 70, '--x2': mob ? 30 : 26, '--r2': 30, '--r1': 32, duration: 0.22, ease: 'power2.inOut' }, 0.52)
        // 3 → 4 · la cámara se retira y sube; la luz se queda en el muro (.78–1)
        .to(rig, { z: -560, y: () => (mob ? 15 : 9) * h(), rotationX: 4, duration: 0.22, ease: 'power2.inOut' }, 0.78)
        .to([blake, cruci], { '--b': 0.45, duration: 0.2 }, 0.8)
        .to(scene, { '--r1': 150, '--r2': 150, '--x1': 58, '--x2': 42, duration: 0.2 }, 0.8)
        .to(q('[data-wall]'), { '--lit': 1, duration: 0.2 }, 0.82)
        // Tipografía que responde a cada toma
        .fromTo(q('[data-cap="1"]'), { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0.2)
        .fromTo(q('[data-cap="2"]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.08 }, 0.44)
        .to(q('[data-cap="2"]'), { opacity: 0, duration: 0.06 }, 0.62)
        .fromTo(q('[data-cap="3"]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.08 }, 0.64)
        .to(q('[data-cap="3"]'), { opacity: 0, duration: 0.06 }, 0.78)
        .fromTo(q('[data-closing]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.08 }, 0.9)
        .set({}, {}, 1)
      return () => {
        delete el.dataset.scrub
      }
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [onProgress])

  const tee = (id: 'blake' | 'cruci', d: typeof BLAKE, alt: string) => (
    <div className={styles.obj} data-obj={id} data-id={id} style={{ '--r': d.w / d.h } as CSSProperties}>
      <span className={styles.shadow} aria-hidden="true" />
      <Image className={styles.tee} src={d.src} width={d.w} height={d.h} draggable={false} priority={id === 'blake'} alt={alt} />
    </div>
  )

  return (
    <section ref={root} className={styles.root} data-live={live} aria-label="Experimento B: Editorial en movimiento">
      <div className={styles.stage}>
        <div className={styles.scene} data-scene>
          <div className={styles.rig} data-rig>
            <div className={styles.wall} data-wall aria-hidden="true">
              <p className={styles.wallWord}>REVERENZA</p>
              <ol className={styles.wallNums}>
                {ROMAN.map((r, i) => (
                  <li key={r} data-on={i < 2}>
                    {r}
                  </li>
                ))}
              </ol>
              <span className={styles.bigI}>I</span>
              <span className={styles.bigII}>II</span>
            </div>
            <div className={styles.floor} aria-hidden="true" />
            {tee('blake', BLAKE, 'Camiseta Blake Ancient, vista frontal (mockup provisional)')}
            {tee('cruci', CRUCI, 'Camiseta Crucifixion, vista frontal (mockup provisional)')}
          </div>
          <span className={styles.shade} aria-hidden="true" />
          <span className={styles.warm} aria-hidden="true" />
        </div>
        <span className={styles.pier} data-pier aria-hidden="true" />

        <p className={styles.meta}>
          <span>MNFSTO — ART DEPT</span>
          <span>Experimento B</span>
        </p>
        <div className={styles.hud}>
          <p className={styles.cap} data-cap="1">
            <b>I</b> Blake Ancient <span>Candem · negro lavado · oversize</span>
          </p>
          <p className={styles.cap} data-cap="2">
            <b>II</b> Crucifixion <span>Suiza · crudo · oversize</span>
          </p>
          <p className={styles.cap} data-cap="3">
            <b>I + II</b> <span>Las dos prendas a la vista</span>
          </p>
          <p className={styles.closing} data-closing>
            Ocho piezas. <em>Dos reveladas.</em>
          </p>
        </div>
      </div>
    </section>
  )
}
