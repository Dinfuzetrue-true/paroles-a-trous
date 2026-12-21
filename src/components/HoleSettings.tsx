import { DENSITIES, MAX_SIZE, type Settings } from '../lib/settings.ts'
import { Choice } from './Choice.tsx'

interface Props {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}

export function HoleSettings({ settings, onChange }: Props) {
  const { size, density } = settings
  return (
    <>
      <div className="stepper" role="group" aria-label="Taille des trous">
        <span>Taille des trous</span>
        <button type="button" className="icon-button" aria-label="Moins de mots" disabled={size <= 1}
          onClick={() => onChange({ size: size - 1 })}>−</button>
        <output>{size} {size > 1 ? 'mots' : 'mot'}</output>
        <button type="button" className="icon-button" aria-label="Plus de mots" disabled={size >= MAX_SIZE}
          onClick={() => onChange({ size: size + 1 })}>+</button>
      </div>
      <Choice legend="Quantité de trous" name="density" value={density} options={DENSITIES}
        onChange={(v) => onChange({ density: v })} />
    </>
  )
}
