import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Song } from '../lib/api.ts'
import { grade, LINES_PER_SCREEN, makeHoles } from '../lib/holes.ts'
import { parseLyrics } from '../lib/lyrics.ts'
import { loadSettings } from '../lib/settings.ts'
import { HoleLine } from '../components/HoleLine.tsx'
import { TopBar } from '../components/TopBar.tsx'

export function Learn({ song }: { song: Song }) {
  const [settings] = useState(loadSettings)
  const [round, setRound] = useState(0)
  const [screen, setScreen] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  const lines = useMemo(() => parseLyrics(song.lyrics).lines, [song.lyrics])
  // `round` relance le tirage des trous.
  const holes = useMemo(() => makeHoles(lines, settings), [lines, settings, round])
  const screens = Math.ceil(lines.length / LINES_PER_SCREEN)
  const first = screen * LINES_PER_SCREEN
  const writing = settings.mode === 'write'
  const back = `#/chanson/${song.id}`

  useEffect(() => {
    scrollTo(0, 0)
    if (writing) form.current?.querySelector('input')?.focus()
  }, [screen, round, writing])
  useEffect(() => { if (checked) button.current?.focus() }, [checked])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!checked) return setChecked(true)
    setChecked(false)
    setScreen(screen + 1)
  }
  const restart = () => {
    setAnswers({})
    setChecked(false)
    setScreen(0)
    setRound(round + 1)
  }
  // Entrée passe au trou suivant ; sur le dernier, elle envoie.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    const inputs = [...form.current!.querySelectorAll('input')]
    const following = inputs[inputs.indexOf(e.currentTarget) + 1]
    if (following) { e.preventDefault(); following.focus() }
  }

  if (screen >= screens) {
    const results = holes.map((segments) => segments.flatMap((s) =>
      s.type === 'hole' ? grade(s.answer, answers[s.id] ?? '') : []))
    const words = results.flat()
    const missed = lines.filter((_, i) => results[i].some((w) => !w.ok))
    return (
      <>
        <TopBar back={back} title={song.title} />
        <main>
          {writing ? (
            <>
              <h1>{words.filter((w) => w.ok).length} sur {words.length} mots trouvés</h1>
              {missed.length > 0 ? (
                <section className="stack">
                  <h2>À revoir</h2>
                  <ul className="missed">{missed.map((line, i) => <li key={i}>{line}</li>)}</ul>
                </section>
              ) : <p>Aucune erreur. Essaie avec des trous plus grands.</p>}
            </>
          ) : (
            <h1>Chanson terminée</h1>
          )}
          <button type="button" className="button primary" onClick={restart}>Recommencer avec d'autres trous</button>
          <a className="button quiet" href={back}>Changer les réglages</a>
        </main>
      </>
    )
  }

  return (
    <>
      <TopBar back={back} title={song.title}>
        <span className="count">{screen + 1} / {screens}</span>
      </TopBar>
      <progress className="progress" max={screens} value={screen + (checked ? 1 : 0)} aria-label="Avancement" />
      <main>
        <form ref={form} className="learn" onSubmit={submit}>
          <div className="lyrics">
            {holes.slice(first, first + LINES_PER_SCREEN).map((segments, i) => (
              <p key={first + i}>
                {!writing ? <HoleLine segments={segments} revealed={checked} /> : segments.map((s, j) => {
                  if (s.type === 'text') return <span key={j}>{s.text}</span>
                  const given = answers[s.id] ?? ''
                  return checked ? <Correction key={j} answer={s.answer} given={given} /> : (
                    <input key={j} id={`hole-${s.id}`} className="hole" value={given} aria-label="Mots manquants"
                      style={{ width: `${Math.max(4, s.answer.length, given.length) + 2}ch` }}
                      onChange={(e) => setAnswers({ ...answers, [s.id]: e.target.value })} onKeyDown={onKeyDown}
                      autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
                  )
                })}
              </p>
            ))}
          </div>
          <button ref={button} className="button primary">
            {checked ? (screen + 1 < screens ? 'Lignes suivantes' : 'Terminer') : writing ? 'Envoyer' : 'Voir les paroles'}
          </button>
        </form>
      </main>
    </>
  )
}

function Correction({ answer, given }: { answer: string; given: string }) {
  const words = grade(answer, given)
  return (
    <span>
      {words.map((w, i) => (
        <span key={i}>{i > 0 && ' '}<mark className={w.ok ? 'good' : 'bad'}>{w.word}</mark></span>
      ))}
      {given.trim() && words.some((w) => !w.ok) && (
        <small className="given"> (ta réponse : {given.trim()})</small>
      )}
    </span>
  )
}
