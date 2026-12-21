/** Index de la ligne chantée à l'instant donné, ou -1 avant la première. */
export function activeLine(times: number[], now: number): number {
  let index = -1
  while (index + 1 < times.length && times[index + 1] <= now) index++
  return index
}

/**
 * Instant où les trous d'une ligne se dévoilent : à la ligne suivante, ou plus
 * tôt si un passage instrumental suit.
 */
export function revealTime(times: number[], index: number, line: string): number {
  const sung = Math.max(4, line.split(/\s+/).length * 0.7 + 2)
  return Math.min(times[index + 1] ?? Infinity, times[index] + sung)
}
