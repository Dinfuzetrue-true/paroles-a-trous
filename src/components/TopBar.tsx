import type { ReactNode } from 'react'

export function TopBar({ back, title, children }: { back: string; title: string; children?: ReactNode }) {
  return (
    <header className="topbar">
      <a className="icon-button" href={back} aria-label="Retour">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </a>
      <span className="topbar-title">{title}</span>
      {children}
    </header>
  )
}
