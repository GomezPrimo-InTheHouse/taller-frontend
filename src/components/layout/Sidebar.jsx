import { NavLink } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext.jsx'
import {
  Home, Users, Car, ClipboardList, FileText,
  DollarSign, Package, Wrench, Sun, Moon
} from 'lucide-react'

// Secciones del sidebar agrupadas por categoría
const navSections = [
  {
    label: 'Principal',
    items: [
      { to: '/dashboard', icon: Home,          label: 'Inicio'       },
      { to: '/clientes',  icon: Users,         label: 'Clientes'     },
      { to: '/vehiculos', icon: Car,           label: 'Vehículos'    },
    ]
  },
  {
    label: 'Operaciones',
    items: [
      { to: '/ordenes',       icon: ClipboardList, label: 'Órdenes'      },
      { to: '/presupuestos',  icon: FileText,      label: 'Presupuestos' },
      { to: '/pagos',         icon: DollarSign,    label: 'Pagos'        },
    ]
  },
  {
    label: 'Inventario',
    items: [
      { to: '/materiales', icon: Package, label: 'Materiales' },
      { to: '/mecanicos',  icon: Users,   label: 'Mecánicos'  },
    ]
  },
]

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <aside
      className="w-56 flex flex-col h-screen sticky top-0"
      style={{
        background: 'var(--bg-primary)',
        borderRight: '0.5px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-4"
        style={{ borderBottom: '0.5px solid var(--border)' }}
      >
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Wrench size={16} color="white" />
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            Taller Pro
          </p>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            Sistema de gestión
          </p>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto flex flex-col gap-1">
        {navSections.map(section => (
          <div key={section.label} className="mb-2">
            {/* Label de sección */}
            <p
              className="text-xs font-medium uppercase tracking-wider px-2 py-2"
              style={{ color: 'var(--text-tertiary)' }}
            >
              {section.label}
            </p>

            {/* Items de navegación */}
            {section.items.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-0.5"
                style={({ isActive }) => ({
                  background: isActive ? '#E6F1FB' : 'transparent',
                  color: isActive ? '#0C447C' : 'var(--text-secondary)',
                  fontWeight: isActive ? 500 : 400,
                })}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={16}
                      strokeWidth={isActive ? 2 : 1.5}
                      color={isActive ? '#0C447C' : 'var(--text-secondary)'}
                    />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer — usuario y toggle de tema */}
      <div
        className="px-3 py-3 flex flex-col gap-3"
        style={{ borderTop: '0.5px solid var(--border)' }}
      >
        {/* Toggle de tema */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm w-full"
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {theme === 'dark'
            ? <Sun size={16} color="var(--text-secondary)" />
            : <Moon size={16} color="var(--text-secondary)" />
          }
          {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        </button>

        {/* Usuario */}
        <div className="flex items-center gap-2 px-1">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
            style={{ background: '#E6F1FB', color: '#0C447C' }}
          >
            JG
          </div>
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              Julián G.
            </p>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
              Administrador
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}