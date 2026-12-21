interface Props<T> {
  legend: string
  name: string
  value: T
  options: { label: string; value: T }[]
  onChange: (value: T) => void
}

export function Choice<T extends string | number>({ legend, name, value, options, onChange }: Props<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice-options">
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
