import { useEffect, useRef, useState } from 'react'

export interface Player {
  getCurrentTime(): number
  seekTo(seconds: number, allowSeekAhead: boolean): void
  playVideo(): void
  destroy(): void
}

declare global {
  interface Window {
    YT?: { Player: new (element: HTMLElement, options: object) => Player }
    onYouTubeIframeAPIReady?: () => void
  }
}

const PLAYING = 1

let loading: Promise<void> | null = null
function loadApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve()
  loading ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve()
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => { loading = null; script.remove(); reject(new Error('youtube')) }
    document.head.append(script)
  })
  return loading
}

function describe(code: number): string {
  if (code === 101 || code === 150) return "Cette vidéo n'autorise pas la lecture hors de YouTube. Choisis une autre version karaoké."
  if (code === 100) return 'Cette vidéo est introuvable ou privée. Vérifie le lien.'
  return `YouTube n'arrive pas à lire cette vidéo (erreur ${code}).`
}

interface Props {
  videoId: string
  onReady: (player: Player | null) => void
  onPlaying?: (playing: boolean) => void
}

export function YouTubePlayer({ videoId, onReady, onPlaying }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const handlers = useRef({ onReady, onPlaying })
  useEffect(() => { handlers.current = { onReady, onPlaying } })

  useEffect(() => {
    let cancelled = false
    let player: Player | null = null
    setError('')
    loadApi().then(() => {
      if (cancelled || !box.current) return
      // YouTube remplace cet élément par son iframe : React ne doit pas le gérer.
      const target = document.createElement('div')
      box.current.replaceChildren(target)
      player = new window.YT!.Player(target, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => { if (!cancelled) handlers.current.onReady(player) },
          onStateChange: (e: { data: number }) => { if (!cancelled) handlers.current.onPlaying?.(e.data === PLAYING) },
          onError: (e: { data: number }) => { if (!cancelled) setError(describe(e.data)) },
        },
      })
    }, () => { if (!cancelled) setError('Impossible de charger YouTube. Vérifie ta connexion internet.') })

    return () => {
      cancelled = true
      handlers.current.onReady(null)
      player?.destroy()
    }
  }, [videoId])

  return (
    <>
      <div className="player" ref={box} />
      {error && <p className="error" role="alert">{error}</p>}
    </>
  )
}
