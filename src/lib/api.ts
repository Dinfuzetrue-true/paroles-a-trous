export interface SongInput {
  title: string
  artist: string
  lyrics: string
  youtubeId: string | null
  timings: number[] | null
  /** Décalage des paroles en secondes : positif, elles arrivent plus tard. */
  shift: number
}
export interface Song extends SongInput {
  id: string
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/songs${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.')
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error ?? `Erreur du serveur (${res.status}).`)
  return data as T
}

export const api = {
  list: () => request<Song[]>(''),
  get: (id: string) => request<Song>(`/${id}`),
  create: (song: SongInput) => request<Song>('', 'POST', song),
  update: (song: Song) => request<Song>(`/${song.id}`, 'PUT', song),
  remove: (id: string) => request<void>(`/${id}`, 'DELETE'),
}
