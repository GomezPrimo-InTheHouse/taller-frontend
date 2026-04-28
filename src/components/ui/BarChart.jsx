// Barra de progreso simple para mostrar métricas por mecánico

export default function BarChart({ label, value, max, color = '#378ADD' }) {
  const percentage = max > 0 ? Math.round((value / max) * 100) : 0

  return (
    <div className="flex items-center gap-3 mb-3 last:mb-0">
      {/* Label */}
      <div
        className="text-xs w-20 flex-shrink-0 truncate"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
      </div>

      {/* Barra de progreso */}
      <div
        className="flex-1 h-1.5 rounded-full overflow-hidden"
        style={{ background: 'var(--bg-tertiary)' }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${percentage}%`, background: color }}
        />
      </div>

      {/* Valor numérico */}
      <div
        className="text-xs font-medium w-6 text-right flex-shrink-0"
        style={{ color: 'var(--text-primary)' }}
      >
        {value}
      </div>
    </div>
  )
}