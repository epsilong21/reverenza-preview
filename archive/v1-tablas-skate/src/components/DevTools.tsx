/**
 * Carga el DevPanel SOLO en desarrollo. El import dinámico queda tras una condición que el bundler
 * resuelve en build → el panel no entra en el export de producción.
 */
export async function DevTools() {
  if (process.env.NODE_ENV !== 'development') return null
  const { DevPanel } = await import('./DevPanel')
  return <DevPanel />
}
