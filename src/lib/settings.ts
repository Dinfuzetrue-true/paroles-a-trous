import { useState } from 'react'

export interface Settings {
  mode: 'write' | 'speak'
  size: number
  density: number
}

export const MAX_SIZE = 8
export const DENSITIES = [
  { label: 'Peu', value: 0.15 },
  { label: 'Moyen', value: 0.3 },
  { label: 'Beaucoup', value: 0.5 },
]

const KEY = 'paroles-a-trous:settings'
const DEFAULTS: Settings = { mode: 'write', size: 1, density: 0.3 }

export function loadSettings(): Settings {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    return {
      mode: s.mode === 'speak' ? 'speak' : 'write',
      size: Math.min(MAX_SIZE, Math.max(1, Math.round(Number(s.size)) || 1)),
      density: DENSITIES.some((d) => d.value === s.density) ? s.density : DEFAULTS.density,
    }
  } catch {
    return DEFAULTS
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings)
  const change = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* navigation privée */ }
  }
  return [settings, change] as const
}
