// Tarjeta de KPI para el dashboard
// Muestra un ícono, valor principal, label y delta (variación)

export default function KpiCard({ icon: Icon, iconBg, iconColor, value, label, delta, deltaUp }) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-2"
      style={{
        background: 'var(--bg-primary)',
        border: '0.5px solid var(--border)',
      }}
    >
      {/* Ícono con fondo de color */}
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: iconBg }}
      >
        <Icon size={16} color={iconColor} strokeWidth={1.5} />
      </div>

      {/* Valor principal */}
      <div
        className="text-2xl font-medium"
        style={{ color: 'var(--text-primary)', lineHeight: 1 }}
      >
        {value}
      </div>

      {/* Label */}
      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </div>

      {/* Delta — variación respecto al período anterior */}
      {delta && (
        <div
          className="text-xs font-medium flex items-center gap-1"
          style={{ color: deltaUp ? '#3B6D11' : '#A32D2D' }}
        >
          <span>{deltaUp ? '↑' : '↓'}</span>
          {delta}
        </div>
      )}
    </div>
  )
}