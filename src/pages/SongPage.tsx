import { useMemo, useState } from 'react'
import { api, type Song } from '../lib/api.ts'
import { LINES_PER_SCREEN, makeHoles } from '../lib/holes.ts'
import { parseLyrics } from '../lib/lyrics.ts'
import { useSettings, type Settings } from '../lib/settings.ts'
import { Choice } from '../components/Choice.tsx'
import { HoleLine } from '../components/HoleLine.tsx'
import { HoleSettings } from '../components/HoleSettings.tsx'
import { TopBar } from '../components/TopBar.tsx'

const MODES: { label: string; value: Settings['mode'] }[] = [
  { label: 'Par écrit', value: 'write' },
  { label: 'À voix haute', value: 'speak' },
]

export function SongPage({ song }: { song: Song }) {
  const [settings, change] = useSettings()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const { size, density } = settings
  const lines = useMemo(() => parseLyrics(song.lyrics).lines, [song.lyrics])
  const preview = useMemo(
    () => makeHoles(lines.slice(0, LINES_PER_SCREEN), { size, density }),
    [lines, size, density],
  )
  const base = `#/chanson/${song.id}`
  const synced = song.timings?.length === lines.length

  const remove = async () => {
    try {
      await api.remove(song.id)
      location.replace('#/')
    } catch (e) { setError((e as Error).message) }
  }

  return (
    <>
      <TopBar back="#/" title=""><a className="text-button" href={`${base}/modifier`}>Modifier</a></TopBar>
      <main>
        <div>
          <h1>{song.title}</h1>
          {song.artist && <p className="muted">{song.artist}</p>}
        </div>

        <section className="stack">
          <div className="preview">
            {preview.map((segments, i) => <p key={i}><HoleLine segments={segments} revealed={false} /></p>)}
          </div>
          <HoleSettings settings={settings} onChange={change} />
          <Choice legend="Réponses" name="mode" value={settings.mode} options={MODES} onChange={(mode) => change({ mode })} />
          <a className="button primary" href={`${base}/apprendre`}>Apprendre</a>
        </section>

        <section className="stage-card stack">
          <h2>N'oubliez pas les paroles</h2>
          {!song.youtubeId ? (
            <>
              <p>Ajoute le lien YouTube d'une version karaoké pour chanter avec des paroles à trous.</p>
              <a className="button light" href={`${base}/modifier`}>Ajouter un lien</a>
            </>
          ) : !synced ? (
            <>
              <p>Écoute la chanson une fois et marque le début de chaque ligne pour caler les paroles.</p>
              <a className="button light" href={`${base}/synchroniser`}>Synchroniser</a>
            </>
          ) : (
            <>
              <p>Les paroles défilent avec la musique. Chaque trou se dévoile une fois la ligne chantée.</p>
              <a className="button light" href={`${base}/karaoke`}>Chanter</a>
              <a className="text-button" href={`${base}/synchroniser`}>Refaire la synchronisation</a>
            </>
          )}
        </section>

        {error && <p className="error" role="alert">{error}</p>}
        {confirming ? (
          <div className="row">
            <button type="button" className="button danger" onClick={remove}>Supprimer définitivement</button>
            <button type="button" className="button quiet" onClick={() => setConfirming(false)}>Garder</button>
          </div>
        ) : (
          <button type="button" className="text-button" onClick={() => setConfirming(true)}>Supprimer la chanson</button>
        )}
      </main>
    </>
  )
}
