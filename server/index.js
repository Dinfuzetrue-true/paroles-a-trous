import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { openDb } from './db.js'
import { createApp } from './app.js'

const root = join(import.meta.dirname, '..')
const dataDir = process.env.DATA_DIR ?? join(root, 'data')
const port = Number(process.env.PORT ?? 3000)

mkdirSync(dataDir, { recursive: true })
const db = openDb(join(dataDir, 'songs.db'))
const server = createApp(db, join(root, 'dist')).listen(port, (err) => {
  if (err) throw err
  console.log(`Paroles à trous écoute sur le port ${port}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => { db.close(); process.exit(0) })
    server.closeAllConnections()
  })
}
