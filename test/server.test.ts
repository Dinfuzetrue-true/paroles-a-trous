import test from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
// @ts-ignore modules JavaScript
import { openDb } from '../server/db.js'
// @ts-ignore
import { createApp } from '../server/app.js'

test('API : créer, lire, modifier, supprimer', async (t) => {
  const db = openDb(':memory:')
  const server = createApp(db, 'dist').listen(0)
  t.after(() => { server.close(); db.close() })
  await new Promise((r) => server.once('listening', r))
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/songs`
  const send = (method: string, url: string, body: unknown) =>
    fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

  assert.equal((await send('POST', base, { title: 'Sans paroles' })).status, 400)
  assert.equal((await send('POST', base, { title: 'A', lyrics: 'b', timings: ['x'] })).status, 400)

  const created = await (await send('POST', base, { title: 'A', lyrics: 'b' })).json()
  assert.deepEqual({ ...created, id: 0 },
    { id: 0, title: 'A', artist: '', lyrics: 'b', youtubeId: null, timings: null, shift: 0 })

  const url = `${base}/${created.id}`
  const updated = await (await send('PUT', url, { ...created, timings: [1.5], shift: -0.5 })).json()
  assert.deepEqual(updated, { ...created, timings: [1.5], shift: -0.5 })
  assert.deepEqual(await (await fetch(base)).json(), [updated])

  assert.equal((await fetch(url, { method: 'DELETE' })).status, 204)
  assert.equal((await fetch(url)).status, 404)
})
