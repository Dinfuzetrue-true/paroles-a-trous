import { useMemo, useState } from 'react'
import { api, type Song } from '../lib/api.ts'
import { parseLyrics } from '../lib/lyrics.ts'
import { TopBar } from '../components/TopBar.tsx'
import { YouTubePlayer, type Player } from '../components/YouTubePlayer.tsx'

/** Temps de réaction moyen, retiré de chaque appui. */
const REACTION = 0.2

export function Sync({ song, onChange }: { song: Song; onChange: (song: Song) => void }) {
  const lines = useMemo(() => parseLyrics(song.lyrics).lines, [song.lyrics])
  const [times, setTimes] = useState<number[]>([])
  const [player, setPlayer] = useState<Player | null>(null)
  const [playing, setPlaying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const back = `#/chanson/${song.id}`
  const done = times.length === lines.length

  const mark = () => {
    if (!player || done) return
    const now = Math.max(times.at(-1) ?? 0, player.getCurrentTime() - REACTION)
    setTimes([...times, Math.round(now * 100) / 100])
  }
  const undo = () => {
    const last = times.at(-1)
    if (last === undefined) return
    setTimes(times.slice(0, -1))
    player?.seekTo(Math.max(0, last - 3), true)
  }
  const save = async () => {
    setSaving(true)
    setError('')
    try {
      onChange(await api.update({ ...song, timings: times, shift: 0 }))
      location.replace(`${back}/karaoke`)
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <div className="stage">
      <TopBar back={back} title="Synchroniser"><span className="count">{times.length} / {lines.length}</span></TopBar>
      <main>
        {song.youtubeId
          ? <YouTubePlayer videoId={song.youtubeId} onReady={setPlayer} onPlaying={setPlaying} />
          : <p>Ajoute d'abord un <a href={`${back}/modifier`}>lien YouTube</a>.</p>}
        {done ? (
          <>
            <p className="next-line">Toutes les lignes sont calées.</p>
            <button type="button" className="button light" onClick={save} disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer et chanter'}
            </button>
          </>
        ) : (
          <>
            <div className="sync-lines">
              <p className="muted">{lines[times.length - 1] ?? 'Lance la vidéo, puis appuie quand cette ligne commence :'}</p>
              <p className="next-line">{lines[times.length]}</p>
              <p className="muted">{lines[times.length + 1] ?? ''}</p>
            </div>
            <button type="button" className="button tap" onClick={mark} disabled={!playing}>
              {playing ? 'La ligne commence' : 'En attente de la musique'}
            </button>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="button" className="text-button" onClick={undo} disabled={times.length === 0}>Annuler le dernier appui</button>
      </main>
    </div>
  )
}
