import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Créditos y licencias — Editions study (REVERENZA)',
  description: 'Atribuciones, licencias y modificaciones de los recursos usados en la vista previa experimental.',
  robots: { index: false, follow: false },
}

const CC = 'https://creativecommons.org/licenses/by-sa/4.0/deed.es'
const linkCls = 'underline underline-offset-2'

export default function Page() {
  return (
    <main style={{ background: 'var(--bone)', color: 'var(--ink)', minHeight: '100dvh' }}>
      <div style={{ maxWidth: '44rem', margin: '0 auto', padding: 'clamp(24px, 6vw, 72px) var(--gutter)', fontFamily: 'var(--font-sans)', lineHeight: 1.6, overflowWrap: 'anywhere' }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          MNFSTO — ART DEPT · Vista previa experimental
        </p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 7vw, 3.2rem)', lineHeight: 1.1, margin: '0.4em 0 0.6em' }}>
          Créditos y licencias
        </h1>
        <p>
          Esta página es una demostración experimental y pública de la colección REVERENZA. No es la web definitiva, no es un entorno
          confidencial y no implica que todos los derechos de las obras mostradas estén resueltos (ver «Pendiente de revisión»).
        </p>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '1.6em 0 0.4em' }}>Fotografías de frescos (CC BY-SA 4.0)</h2>
        <p>
          Las pinturas de Giovanni Battista Tiepolo (Residencia de Würzburg) son anteriores a 1800, pero <strong>las fotografías utilizadas
          están protegidas</strong> y se usan bajo la licencia{' '}
          <a className={linkCls} href={CC} target="_blank" rel="noopener noreferrer">Creative Commons Atribución-CompartirIgual 4.0</a>.
          Autora de ambas fotografías: Myriam Thyes («obra propia», Wikimedia Commons).
        </p>
        <ul style={{ paddingLeft: '1.2em', listStyle: 'disc' }}>
          <li>
            Cielo inicial y primer plano: <em>Asia</em> —{' '}
            <a className={linkCls} href="https://commons.wikimedia.org/wiki/File:Tiepolo-residence-wuerzburg-asia.jpg" target="_blank" rel="noopener noreferrer">
              File:Tiepolo-residence-wuerzburg-asia.jpg
            </a>
          </li>
          <li>
            Segundo cielo: <em>África y Europa</em> —{' '}
            <a className={linkCls} href="https://commons.wikimedia.org/wiki/File:Tiepolo-residence-wuerzburg-africa-europe.jpg" target="_blank" rel="noopener noreferrer">
              File:Tiepolo-residence-wuerzburg-africa-europe.jpg
            </a>
          </li>
        </ul>
        <p>
          <strong>Modificaciones realizadas por MANIFESTO:</strong> reescalado a 2400 px de ancho, conversión a WebP con compresión con pérdida y, en el
          primer plano, una máscara de degradado que deja transparente la mitad superior de <em>Asia</em>. En la escena además se
          amplían, desplazan, recortan, funden y se les aplican filtros de brillo y saturación mientras se hace scroll. Estas adaptaciones se comparten con
          la misma licencia, CC BY-SA 4.0. No se sugiere que la autora ni Wikimedia respalden este proyecto.
        </p>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '1.6em 0 0.4em' }}>Lámina de William Blake (dominio público)</h2>
        <p>
          El orbe es un recorte del frontispicio de <em>Europe a Prophecy</em> (1794), copia K, de William Blake, reproducido por The William Blake
          Archive y catalogado como dominio público en Wikimedia Commons:{' '}
          <a className={linkCls} href="https://commons.wikimedia.org/wiki/File:Europe_a_Prophecy_copy_K_plate_01.jpg" target="_blank" rel="noopener noreferrer">
            File:Europe_a_Prophecy_copy_K_plate_01.jpg
          </a>
          . Modificaciones: recorte, reescalado a 900 px de ancho, borde difuminado en degradado radial, conversión a WebP y ampliación animada.
        </p>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '1.6em 0 0.4em' }}>Material de MANIFESTO (provisional)</h2>
        <p>
          Las camisetas (Blake Ancient y Crucifixion) son <strong>mockups provisionales</strong> extraídos de la ficha técnica de la colección, y las cuatro
          tablas son recortes provisionales de la propia marca. Marca, nombre y composición: © MNFSTO — ART DEPT. La licencia CC BY-SA no se extiende a este material.
        </p>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '1.6em 0 0.4em' }}>Pendiente de revisión de derechos</h2>
        <p>
          Algunas estampas de las prendas y tablas reproducen o reinterpretan obras de terceros. <strong>No se declara que existan permisos de
          reproducción para ellas</strong>; su uso en esta vista previa es provisional y debe resolverse antes de cualquier uso comercial.
        </p>

        <p style={{ marginTop: '2.4em' }}>
          <Link className={linkCls} href="/motion-lab/editions-study" prefetch={false}>← Volver a la experiencia</Link>
        </p>
      </div>
    </main>
  )
}
