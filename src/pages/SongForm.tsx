import { useState, type FormEvent } from 'react'
import { api, type Song } from '../lib/api.ts'
import { parseLyrics, parseYoutubeId } from '../lib/lyrics.ts'
import { TopBar } from '../components/TopBar.tsx'

export function SongForm({ song, onChange }: { song?: Song; onChange?: (song: Song) => void }) {
  const [title, setTitle] = useState(song?.title ?? '')
  const [artist, setArtist] = useState(song?.artist ?? '')
  const [lyrics, setLyrics] = useState(song?.lyrics ?? '')
  const [youtube, setYoutube] = useState(song?.youtubeId ? `https://youtu.be/${song.youtubeId}` : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const parsed = parseLyrics(lyrics)
  const losesSync = !!song?.timings && !parsed.times && parsed.lines.length !== song.timings.length

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const youtubeId = youtube.trim() ? parseYoutubeId(youtube) : null
    if (youtube.trim() && !youtubeId) return setError("Ce lien YouTube n'est pas reconnu. Copie-le depuis le bouton Partager de YouTube.")
    if (parsed.lines.length === 0) return setError('Colle au moins une ligne de paroles.')
    const input = {
      title, artist, youtubeId,
      lyrics: parsed.times ? parsed.lines.join('\n') : lyrics,
      timings: parsed.times ?? (losesSync ? null : song?.timings ?? null),
      shift: parsed.times || losesSync ? 0 : song?.shift ?? 0,
    }
    setSaving(true)
    setError('')
    try {
      const saved = song ? await api.update({ ...input, id: song.id }) : await api.create(input)
      onChange?.(saved)
      location.replace(`#/chanson/${saved.id}`)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <>
      <TopBar back={song ? `#/chanson/${song.id}` : '#/'} title={song ? 'Modifier' : 'Nouvelle chanson'} />
      <main>
        <form className="form" onSubmit={save}>
          <label htmlFor="title">Titre
            <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
          </label>
          <label htmlFor="artist">Artiste (facultatif)
            <input id="artist" value={artist} onChange={(e) => setArtist(e.target.value)} maxLength={200} />
          </label>
          <label htmlFor="lyrics">Paroles
            <textarea id="lyrics" value={lyrics} onChange={(e) => setLyrics(e.target.value)} rows={12} required
              maxLength={50000} aria-describedby="lyrics-help" />
          </label>
          <p id="lyrics-help" className="hint">
            {parsed.times
              ? `Paroles synchronisées détectées : ${parsed.lines.length} lignes.`
              : 'Une phrase par ligne. Les paroles au format LRC (avec les temps) sont synchronisées toutes seules.'}
          </p>
          <label htmlFor="youtube">Lien YouTube de la version karaoké (facultatif)
            <input id="youtube" value={youtube} onChange={(e) => setYoutube(e.target.value)} inputMode="url"
              autoCapitalize="off" autoCorrect="off" placeholder="https://youtu.be/…" aria-describedby="youtube-help" />
          </label>
          <p id="youtube-help" className="hint">Choisis une version instrumentale, sans le chanteur. Elle sert au mode « N'oubliez pas les paroles ».</p>
          {losesSync && <p className="hint warn">Le nombre de lignes a changé : il faudra refaire la synchronisation.</p>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="button primary" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
        </form>
      </main>
    </>
  )
}
