export type Quality = 'high' | 'low'

/** Desktop keeps AO and a higher pixel ratio. Phones and modest CPUs stay lighter. */
export function detectQuality(): Quality {
  if (typeof navigator === 'undefined') return 'high'
  const cores = navigator.hardwareConcurrency || 8
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  const narrow = window.matchMedia('(max-width: 820px)').matches
  const coarse = window.matchMedia('(pointer: coarse)').matches
  if (connection?.saveData || cores <= 4 || narrow || (coarse && cores <= 6)) return 'low'
  return 'high'
}
