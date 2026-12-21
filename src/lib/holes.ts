import { isSmallWord } from './smallWords.ts'

export interface HoleOptions {
  /** Nombre de mots consécutifs cachés dans un trou. */
  size: number
  /** Part des mots à cacher, entre 0 et 1. */
  density: number
}

export type Segment =
  | { type: 'text'; text: string }
  | { type: 'hole'; id: string; answer: string }

export const LINES_PER_SCREEN = 3

const isWord = (token: string) => /[\p{L}\p{N}]/u.test(token)

/**
 * Place les trous au hasard, écran par écran, pour que chaque groupe de
 * 3 lignes en contienne au moins un. Deux trous sont toujours séparés par
 * au moins un mot visible. Un petit mot (« si », « un », « elle »…) n'est jamais
 * caché seul : le trou s'étend alors jusqu'au mot important le plus proche.
 */
export function makeHoles(lines: string[], { size, density }: HoleOptions, random = Math.random): Segment[][] {
  const result: Segment[][] = []
  for (let first = 0; first < lines.length; first += LINES_PER_SCREEN) {
    const group = lines.slice(first, first + LINES_PER_SCREEN).map((line) => {
      const tokens = line.split(/\s+/).filter(Boolean)
      const words = tokens.flatMap((t, i) => (isWord(t) ? [i] : []))
      return { tokens, words, holes: [] as { start: number; length: number }[] }
    })
    const wordCount = group.reduce((n, l) => n + l.words.length, 0)
    const target = Math.max(1, Math.round(wordCount * density))
    let hidden = 0

    while (hidden < target) {
      const spots = group.flatMap((line) => {
        const small = line.words.map((i) => isSmallWord(line.tokens[i]))
        const free: { line: typeof line; start: number; length: number }[] = []
        for (let from = 0; from + Math.min(size, small.length) <= small.length; from++) {
          const { start, length } = extend(small, from, Math.min(size, small.length))
          if (length > 0 && line.holes.every((h) => start > h.start + h.length || start + length < h.start)) {
            free.push({ line, start, length })
          }
        }
        return free
      })
      if (spots.length === 0) break
      const spot = spots[Math.floor(random() * spots.length)]
      spot.line.holes.push({ start: spot.start, length: spot.length })
      hidden += spot.length
    }

    group.forEach((line, i) => result.push(toSegments(line.tokens, line.words, line.holes, first + i)))
  }
  return result
}

/** Agrandit un trou fait uniquement de petits mots, vers la suite de la ligne puis vers son début. */
function extend(small: boolean[], start: number, length: number) {
  let end = start + length
  const onlySmall = () => small.slice(start, end).every(Boolean)
  while (end < small.length && onlySmall()) end++
  while (start > 0 && onlySmall()) start--
  return { start, length: end - start }
}

function toSegments(
  tokens: string[],
  words: number[],
  holes: { start: number; length: number }[],
  lineIndex: number,
): Segment[] {
  const segments: Segment[] = []
  let text = ''
  let next = 0
  for (const hole of [...holes].sort((a, b) => a.start - b.start)) {
    const from = words[hole.start]
    const to = words[hole.start + hole.length - 1]
    // La ponctuation autour du trou reste visible.
    const [, before, answer, after] =
      /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su.exec(tokens.slice(from, to + 1).join(' '))!
    text += tokens.slice(next, from).map((t) => `${t} `).join('') + before
    if (text) segments.push({ type: 'text', text })
    segments.push({ type: 'hole', id: `${lineIndex}-${hole.start}`, answer })
    next = to + 1
    text = after + (next < tokens.length ? ' ' : '')
  }
  text += tokens.slice(next).join(' ')
  if (text) segments.push({ type: 'text', text })
  return segments
}

/** Ignore majuscules, accents, ligatures, apostrophes et ponctuation. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]/gu, '')
}

/** Corrige une réponse mot à mot : un mot oublié ne rend pas faux les suivants. */
export function grade(answer: string, given: string): { word: string; ok: boolean }[] {
  const words = answer.split(/\s+/)
  if (normalize(answer) === normalize(given)) return words.map((word) => ({ word, ok: true }))

  const a = words.map(normalize)
  const b = given.split(/\s+/).map(normalize).filter(Boolean)
  // Plus longue sous-suite commune.
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
    }
  }
  const ok = a.map(() => false)
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) { ok[i] = true; i++; j++ }
    else if (best[i + 1][j] >= best[i][j + 1]) i++
    else j++
  }
  return words.map((word, i) => ({ word, ok: ok[i] || a[i] === '' }))
}
