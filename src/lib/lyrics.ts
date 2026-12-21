export interface ParsedLyrics {
  /** Lignes chantées, sans titres de section ni lignes vides. */
  lines: string[]
  /** Début de chaque ligne en secondes, si les paroles étaient au format LRC. */
  times: number[] | null
}

const TIME_TAG = /\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g
/** Exclut les lignes vides, « ♪ » et les titres de section comme [Refrain]. */
const isSung = (line: string) => /[\p{L}\p{N}]/u.test(line) && !/^\[[^\]]*\]$/.test(line)

/** Découpe des paroles collées, en texte simple ou au format LRC. */
export function parseLyrics(text: string): ParsedLyrics {
  // La norme LRC : un décalage positif fait apparaître les paroles plus tôt.
  const offset = Number(/^\s*\[offset:\s*([+-]?\d+)\s*\]/im.exec(text)?.[1] ?? 0) / 1000
  const untimed: string[] = []
  const timed: { time: number; line: string }[] = []
  let allTimed = true

  for (const raw of text.split(/\r?\n/)) {
    const times = [...raw.matchAll(TIME_TAG)].map(
      (m) => Number(m[1]) * 60 + Number(m[2].replace(':', '.')),
    )
    const line = raw
      .replace(TIME_TAG, '')
      .replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (!isSung(line)) continue
    untimed.push(line)
    if (times.length === 0) allTimed = false
    for (const time of times) timed.push({ time: Math.max(0, time - offset), line })
  }

  if (!allTimed || timed.length === 0) return { lines: untimed, times: null }
  timed.sort((a, b) => a.time - b.time)
  return { lines: timed.map((t) => t.line), times: timed.map((t) => t.time) }
}

/** Reconnaît les différentes formes de lien YouTube. Renvoie l'identifiant de la vidéo. */
export function parseYoutubeId(input: string): string | null {
  const value = input.trim()
  if (/^[\w-]{11}$/.test(value)) return value
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    const host = url.hostname.replace(/^(www|m|music)\./, '')
    let id: string | null | undefined = null
    if (host === 'youtu.be') id = url.pathname.split('/')[1]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = url.searchParams.get('v') ?? /^\/(?:embed|shorts|live|v)\/([^/]+)/.exec(url.pathname)?.[1]
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}
