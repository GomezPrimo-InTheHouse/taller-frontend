// Fila de orden de trabajo para el listado del dashboard
// Muestra el vehículo, cliente, mecánico y estado

import Badge from './Badge.jsx'
import { truncate } from '../../lib/utils.js'

// Mapeo de estado_id a color y label para el Badge
const estadoConfig = {
  1: { label: 'Pendiente',         color: 'amber'  },
  2: { label: 'En progreso',       color: 'blue'   },
  3: { label: 'Esp. repuesto',     color: 'purple' },
  4: { label: 'Terminado',         color: 'green'  },
  5: { label: 'Entregado',         color: 'gray'   },
  6: { label: 'Cancelado',         color: 'red'    },
}

// Colores del punto indicador por estado
const dotColor = {
  1: '#EF9F27',
  2: '#378ADD',
  3: '#7F77DD',
  4: '#639922',
  5: '#888780',
  6: '#E24B4A',
}

export default function OrderRow({ orden }) {
  const estado = estadoConfig[orden.estado_id] || estadoConfig[1]
  const dot    = dotColor[orden.estado_id]    || dotColor[1]

  return (
    <div
      className="flex items-center gap-3 py-3"
      style={{ borderBottom: '0.5px solid var(--border)' }}
    >
      {/* Punto de color según estado */}
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: dot }}
      />

      {/* Info principal */}
      <div className="flex-1 min-w-0">
        <div
          className="text-sm font-medium truncate"
          style={{ color: 'var(--text-primary)' }}
        >
          {orden.vehiculos?.marca} {orden.vehiculos?.modelo} — {orden.vehiculos?.patente}
        </div>
        <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {truncate(orden.clientes?.nombre, 20)}
          {orden.mecanicos?.nombre ? ` · ${truncate(orden.mecanicos.nombre, 15)}` : ''}
        </div>
      </div>

      {/* Badge de estado */}
      <Badge label={estado.label} color={estado.color} />
    </div>
  )
}