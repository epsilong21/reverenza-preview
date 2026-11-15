import type { ReverenzaMode } from './reveal'

/**
 * Modo de la landing, fijado EN EL BUILD (no en el cliente): `REVERENZA_MODE=presentation npm run build`.
 *  - `presentation`: las ocho prendas se muestran reveladas desde el primer HTML; sin contadores, selladas ni agenda.
 *  - `scheduled` (por defecto): comportamiento original por fechas (`revealAt`), contadores y desbloqueos en vivo.
 * Next inyecta el valor en tiempo de compilación (next.config.ts), así que servidor, export estático y cliente coinciden.
 */
export const REVERENZA_MODE: ReverenzaMode = process.env.NEXT_PUBLIC_REVERENZA_MODE === 'presentation' ? 'presentation' : 'scheduled'
export const IS_PRESENTATION = REVERENZA_MODE === 'presentation'
