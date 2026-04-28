import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Home, Users, Car, ClipboardList,
  DollarSign, MoreHorizontal, X,
  FileText, Package
} from 'lucide-react'

// Items principales del bottom bar
const mainItems = [
  { to: '/dashboard', icon: Home,          label: 'Inicio'    },
  { to: '/clientes',  icon: Users,         label: 'Clientes'  },
  { to: '/vehiculos', icon: Car,           label: 'Vehículos' },
  { to: '/ordenes',   icon: ClipboardList, label: 'Órdenes'   },
  { to: '/pagos',     icon: DollarSign,    label: 'Pagos'     },
]

// Items extra que aparecen en el menú "Más"
const extraItems = [
  { to: '/presupuestos', icon: FileText, label: 'Presupuestos' },
  { to: '/materiales',   icon: Package,  label: 'Materiales'   },
  { to: '/mecanicos',    icon: Users,    label: 'Mecánicos'    },
]

export default function BottomBar() {
  const [moreOpen, setMoreOpen] = useState(false)

  return (
    <>
      {/* ── MENÚ "MÁS" — aparece desde abajo cuando se abre ── */}
      {moreOpen && (
        <>
          {/* Overlay para cerrar tocando afuera */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMoreOpen(false)}
          />

          {/* Panel con las secciones extra */}
          <div
            className="fixed bottom-16 left-0 right-0 z-50 mx-4 mb-2 rounded-2xl p-4"
            style={{
              background: 'var(--bg-primary)',
              border: '0.5px solid var(--border)',
              boxShadow: '0 -4px 24px rgba(0,0,0,0.08)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <p
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Más secciones
              </p>
              <button onClick={() => setMoreOpen(false)}>
                <X size={16} style={{ color: 'var(--text-tertiary)' }} />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {extraItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl"
                  style={({ isActive }) => ({
                    background: isActive ? '#E6F1FB' : 'var(--bg-secondary)',
                    color: isActive ? '#0C447C' : 'var(--text-secondary)',
                    fontWeight: isActive ? 500 : 400,
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={18}
                        strokeWidth={isActive ? 2 : 1.5}
                        color={isActive ? '#0C447C' : 'var(--text-secondary)'}
                      />
                      <span className="text-sm">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── BOTTOM BAR PRINCIPAL ── */}
      <nav
        className="fixed bottom-0 left-0 right-0 flex items-center z-40 pb-safe"
        style={{
          background: 'var(--bg-primary)',
          borderTop: '0.5px solid var(--border)',
        }}
      >
        {/* Items principales */}
        {mainItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className="flex-1 flex flex-col items-center gap-1 py-2 px-1"
            style={({ isActive }) => ({
              color: isActive ? '#185FA5' : 'var(--text-tertiary)',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
                <span className="text-xs" style={{ fontWeight: isActive ? 500 : 400 }}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}

        {/* Botón "Más" */}
        <button
          onClick={() => setMoreOpen(prev => !prev)}
          className="flex-1 flex flex-col items-center gap-1 py-2 px-1"
          style={{ color: moreOpen ? '#185FA5' : 'var(--text-tertiary)' }}
        >
          <MoreHorizontal size={20} strokeWidth={moreOpen ? 2 : 1.5} />
          <span className="text-xs" style={{ fontWeight: moreOpen ? 500 : 400 }}>
            Más
          </span>
        </button>
      </nav>
    </>
  )
}