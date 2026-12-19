export default function Stars({ value = 0, onChange }) {
  return (
    <span className={onChange ? 'stars stars-input' : 'stars'} aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? 'on' : ''} onClick={onChange ? () => onChange(n) : undefined}
          role={onChange ? 'button' : undefined}>♥</span>
      ))}
    </span>
  )
}
