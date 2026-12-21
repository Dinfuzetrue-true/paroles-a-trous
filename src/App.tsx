import { useEffect, useState } from 'react'
import { api, type Song } from './lib/api.ts'
import { TopBar } from './components/TopBar.tsx'
import { Library } from './pages/Library.tsx'
import { SongForm } from './pages/SongForm.tsx'
import { SongPage } from './pages/SongPage.tsx'
import { Learn } from './pages/Learn.tsx'
import { Sync } from './pages/Sync.tsx'
import { Karaoke } from './pages/Karaoke.tsx'

const readRoute = () => location.hash.replace(/^#\/?/, '').split('/')

function useRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const update = () => { setRoute(readRoute()); scrollTo(0, 0) }
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  return route
}

export function App() {
  const [page, id, view = ''] = useRoute()
  if (page === 'nouvelle') return <SongForm />
  if (page === 'chanson' && id) return <SongRoute key={id} id={id} view={view} />
  return <Library />
}

function SongRoute({ id, view }: { id: string; view: string }) {
  const [song, setSong] = useState<Song | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let current = true
    api.get(id).then((s) => current && setSong(s), (e: Error) => current && setError(e.message))
    return () => { current = false }
  }, [id])

  if (!song) {
    return (
      <>
        <TopBar back="#/" title="" />
        <main>{error ? <p className="error" role="alert">{error}</p> : <p className="muted">Chargement…</p>}</main>
      </>
    )
  }
  switch (view) {
    case 'modifier': return <SongForm song={song} onChange={setSong} />
    case 'apprendre': return <Learn song={song} />
    case 'synchroniser': return <Sync song={song} onChange={setSong} />
    case 'karaoke': return <Karaoke song={song} onChange={setSong} />
    default: return <SongPage song={song} />
  }
}
