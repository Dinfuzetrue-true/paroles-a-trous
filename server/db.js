import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'

export function openDb(file) {
  const db = new DatabaseSync(file)
  db.exec(`
    CREATE TABLE IF NOT EXISTS songs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      lyrics TEXT NOT NULL,
      youtube_id TEXT,
      timings TEXT,
      shift REAL NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )
  `)

  const toSong = (row) => row && {
    id: row.id,
    title: row.title,
    artist: row.artist,
    lyrics: row.lyrics,
    youtubeId: row.youtube_id,
    timings: row.timings ? JSON.parse(row.timings) : null,
    shift: row.shift,
  }
  const params = (s) => [
    s.title, s.artist, s.lyrics, s.youtubeId,
    s.timings ? JSON.stringify(s.timings) : null, s.shift, new Date().toISOString(),
  ]
  const get = (id) => toSong(db.prepare('SELECT * FROM songs WHERE id = ?').get(id))

  return {
    list: () => db.prepare('SELECT * FROM songs ORDER BY title COLLATE NOCASE').all().map(toSong),
    get,
    create(song) {
      const id = randomUUID()
      db.prepare(`INSERT INTO songs (title, artist, lyrics, youtube_id, timings, shift, updated_at, id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(...params(song), id)
      return get(id)
    },
    update(id, song) {
      db.prepare(`UPDATE songs SET title = ?, artist = ?, lyrics = ?, youtube_id = ?, timings = ?,
        shift = ?, updated_at = ? WHERE id = ?`).run(...params(song), id)
      return get(id)
    },
    remove: (id) => db.prepare('DELETE FROM songs WHERE id = ?').run(id).changes > 0,
    close: () => db.close(),
  }
}
