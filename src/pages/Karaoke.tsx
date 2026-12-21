import { useEffect, useMemo, useRef, useState } from 'react'
import { api, type Song } from '../lib/api.ts'
import { makeHoles } from '../lib/holes.ts'
import { activeLine, revealTime } from '../lib/karaoke.ts'
import { parseLyrics } from '../lib/lyrics.ts'
import { useSettings } from '../lib/settings.ts'
import { HoleLine } from '../components/HoleLine.tsx'
import { HoleSettings } from '../components/HoleSettings.tsx'
import { TopBar } from '../components/TopBar.tsx'
import { YouTubePlayer, type Player } from '../components/YouTubePlayer.tsx'

export function Karaoke({ song, onChange }: { song: Song; onChange: (song: Song) => void }) {
  const [settings, change] = useSettings()
  const [round, setRound] = useState(0)
  const [player, setPlayer] = useState<Player | null>(null)
  const [now, setNow] = useState(0)
  const [shift, setShift] = useState(song.shift)
  const [error, setError] = useState('')
  const list = useRef<HTMLDivElement>(null)

  const { size, density } = settings
  const lines = useMemo(() => parseLyrics(song.lyrics).lines, [song.lyrics])
  // `round` relance le tirage des trous.
  const holes = useMemo(() => makeHoles(lines, { size, density }), [lines, size, density, round])
  const times = song.timings?.length === lines.length ? song.timings : null
  const position = now - shift
  const active = times ? activeLine(times, position) : -1
  const back = `#/chanson/${song.id}`

  useEffect(() => {
    if (!player) return
    const timer = setInterval(() => setNow(player.getCurrentTime() || 0), 100)
    return () => clearInterval(timer)
  }, [player])

  // Garde la ligne chantée au milieu du cadre.
  useEffect(() => {
    const box = list.current
    const line = box?.children[Math.max(0, active)] as HTMLElement | undefined
    if (!box || !line) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    box.scrollTo({
      top: line.offsetTop - (box.clientHeight - line.offsetHeight) / 2,
      behavior: still ? 'auto' : 'smooth',
    })
  }, [active, holes])

  // Enregistre le décalage une fois le réglage terminé.
  useEffect(() => {
    if (shift === song.shift) return
    const timer = setTimeout(() => {
      api.update({ ...song, shift }).then(onChange, (e: Error) => setError(e.message))
    }, 600)
    return () => clearTimeout(timer)
  }, [shift, song, onChange])

  const move = (by: number) => setShift((s) => Math.round((s + by) * 100) / 100)
  const replay = () => {
    setRound(round + 1)
    player?.seekTo(0, true)
    player?.playVideo()
  }

  if (!song.youtubeId || !times) {
    return (
      <div className="stage">
        <TopBar back={back} title={song.title} />
        <main>
          <p>Il manque le lien YouTube ou la synchronisation des paroles.</p>
          <a className="button light" href={back}>Revenir à la chanson</a>
        </main>
      </div>
    )
  }

  return (
    <div className="stage">
      <TopBar back={back} title={song.title} />
      <main>
        <YouTubePlayer videoId={song.youtubeId} onReady={setPlayer} />
        <div className="scroller" ref={list}>
          {holes.map((segments, i) => (
            <p key={i} className={i === active ? 'current' : undefined}>
              <HoleLine segments={segments} revealed={position >= revealTime(times, i, lines[i])} />
            </p>
          ))}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="stepper" role="group" aria-label="Décalage des paroles">
          <span>Décalage des paroles</span>
          <button type="button" className="icon-button" aria-label="Avancer les paroles" onClick={() => move(-0.25)}>−</button>
          <output>{shift.toLocaleString('fr-FR', { signDisplay: 'exceptZero' })} s</output>
          <button type="button" className="icon-button" aria-label="Retarder les paroles" onClick={() => move(0.25)}>+</button>
        </div>
        <HoleSettings settings={settings} onChange={change} />
        <button type="button" className="button light" onClick={replay}>Recommencer avec d'autres trous</button>
      </main>
    </div>
  )
}
