import express from 'express'

/** Valide le corps d'une requête. Renvoie { song } ou { error }. */
export function readSong(body) {
  const b = body ?? {}
  const text = (v) => (typeof v === 'string' ? v.trim() : '')
  const song = {
    title: text(b.title),
    artist: text(b.artist),
    lyrics: text(b.lyrics),
    youtubeId: b.youtubeId || null,
    timings: b.timings ?? null,
    shift: b.shift ?? 0,
  }
  if (!song.title || song.title.length > 200) return { error: 'Le titre est obligatoire (200 caractères maximum).' }
  if (song.artist.length > 200) return { error: "Le nom de l'artiste est trop long." }
  if (!song.lyrics || song.lyrics.length > 50_000) return { error: 'Les paroles sont obligatoires (50 000 caractères maximum).' }
  if (song.youtubeId !== null && !/^[\w-]{11}$/.test(song.youtubeId)) return { error: 'Le lien YouTube est invalide.' }
  if (song.timings !== null && !(
    Array.isArray(song.timings) && song.timings.length <= 5000 &&
    song.timings.every((t) => Number.isFinite(t) && t >= 0)
  )) return { error: 'La synchronisation est invalide.' }
  if (!Number.isFinite(song.shift) || Math.abs(song.shift) > 600) return { error: 'Le décalage est invalide.' }
  return { song }
}

export function createApp(db, staticDir) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '1mb' }))

  const notFound = (res) => res.status(404).json({ error: 'Chanson introuvable.' })

  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.get('/api/songs', (_req, res) => res.json(db.list()))
  app.get('/api/songs/:id', (req, res) => {
    const song = db.get(req.params.id)
    return song ? res.json(song) : notFound(res)
  })
  app.post('/api/songs', (req, res) => {
    const { song, error } = readSong(req.body)
    return error ? res.status(400).json({ error }) : res.status(201).json(db.create(song))
  })
  app.put('/api/songs/:id', (req, res) => {
    if (!db.get(req.params.id)) return notFound(res)
    const { song, error } = readSong(req.body)
    return error ? res.status(400).json({ error }) : res.json(db.update(req.params.id, song))
  })
  app.delete('/api/songs/:id', (req, res) =>
    db.remove(req.params.id) ? res.status(204).end() : notFound(res))
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Adresse inconnue.' }))

  app.use(express.static(staticDir))

  app.use((err, _req, res, _next) => {
    const status = err.status ?? 500
    if (status >= 500) console.error(err)
    res.status(status).json({ error: status >= 500 ? 'Erreur du serveur.' : 'Requête invalide.' })
  })
  return app
}
