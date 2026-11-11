import type { Metadata, Viewport } from 'next'
import { Archivo, Bodoni_Moda, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'

const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  variable: '--font-bodoni',
  display: 'swap',
  style: ['normal', 'italic'],
  axes: ['opsz'],
})
const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap', axes: ['wdth'] })
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-plex-mono',
  display: 'swap',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'MNFSTO — ART DEPT · Drop 01',
  description: 'Arte convertido en tablas de skate. Cuatro piezas, reveladas una a una.',
  robots: { index: false, follow: false }, // prototipo: no indexar hasta publicar
  openGraph: {
    title: 'MNFSTO — ART DEPT · Drop 01',
    description: 'Arte convertido en tablas de skate. Cuatro piezas, reveladas una a una.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ece6d8',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${bodoni.variable} ${archivo.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
