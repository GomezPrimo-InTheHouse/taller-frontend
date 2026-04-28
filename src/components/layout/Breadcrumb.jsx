import { useLocation, Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

// Mapeo de rutas a nombres legibles
const routeNames = {
  dashboard:    'Inicio',
  clientes:     'Clientes',
  vehiculos:    'Vehículos',
  ordenes:      'Órdenes',
  presupuestos: 'Presupuestos',
  pagos:        'Pagos',
  materiales:   'Materiales',
  mecanicos:    'Mecánicos',
}

export default function Breadcrumb() {
  const { pathname } = useLocation()

  // Generamos los segmentos del breadcrumb desde la URL
  const segments = pathname
    .split('/')
    .filter(Boolean)
    .map((segment, index, arr) => ({
      label: routeNames[segment] || segment,
      path: '/' + arr.slice(0, index + 1).join('/'),
      isLast: index === arr.length - 1,
    }))

  return (
    <nav className="flex items-center gap-1">
      {/* Raíz siempre visible */}
      <Link
        to="/dashboard"
        className="text-xs hover:underline"
        style={{ color: 'var(--text-tertiary)' }}
      >
        Taller Pro
      </Link>

      {segments.map(({ label, path, isLast }) => (
        <span key={path} className="flex items-center gap-1">
          <ChevronRight size={12} color="var(--text-tertiary)" />
          {isLast ? (
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              {label}
            </span>
          ) : (
            <Link
              to={path}
              className="text-xs hover:underline"
              style={{ color: 'var(--text-tertiary)' }}
            >
              {label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  )
}