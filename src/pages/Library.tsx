import { useEffect, useState } from 'react'
import { api, type Song } from '../lib/api.ts'
import { EXAMPLE } from '../lib/example.ts'
import { parseLyrics } from '../lib/lyrics.ts'

export function Library() {
  const [songs, setSongs] = useState<Song[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.list().then(setSongs, (e: Error) => setError(e.message))
  }, [])

  const addExample = async () => {
    try {
      const song = await api.create(EXAMPLE)
      location.hash = `#/chanson/${song.id}`
    } catch (e) { setError((e as Error).message) }
  }

  return (
    <main className="library">
      <h1>Paroles <span className="title-hole">à trous</span></h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!songs && !error && <p className="muted">Chargement…</p>}
      {songs?.length === 0 && (
        <div className="stack">
          <p>Colle les paroles d'une chanson pour commencer à l'apprendre.</p>
          <button type="button" className="button quiet" onClick={addExample}>Essayer avec « À la claire fontaine »</button>
        </div>
      )}
      {songs && songs.length > 0 && (
        <ul className="songs">
          {songs.map((s) => (
            <li key={s.id}>
              <a href={`#/chanson/${s.id}`}>
                <strong>{s.title}</strong>
                <span className="muted">{[s.artist, `${parseLyrics(s.lyrics).lines.length} lignes`].filter(Boolean).join(', ')}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <a className="button primary" href="#/nouvelle">Ajouter une chanson</a>
    </main>
  )
}
