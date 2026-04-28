export default function FormField({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          className="text-xs font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          {label}
        </label>
      )}
      {children}
      {error && (
        <span className="text-xs" style={{ color: '#A32D2D' }}>
          {error}
        </span>
      )}
    </div>
  )
}