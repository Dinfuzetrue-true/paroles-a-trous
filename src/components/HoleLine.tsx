import type { Segment } from '../lib/holes.ts'

/** Une ligne dont les trous sont soit cachés, soit dévoilés. */
export function HoleLine({ segments, revealed }: { segments: Segment[]; revealed: boolean }) {
  return segments.map((s, i) => {
    if (s.type === 'text') return <span key={i}>{s.text}</span>
    if (revealed) return <mark key={i} className="hole shown">{s.answer}</mark>
    return (
      <span key={i} className="hole hidden" role="img" aria-label="trou">
        {/* À peu près la largeur de la réponse, pour que la ligne bouge peu. */}
        <span aria-hidden="true">{s.answer.replace(/\S/g, 'n')}</span>
      </span>
    )
  })
}
