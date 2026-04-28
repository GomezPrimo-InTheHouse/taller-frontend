import { useTheme } from '../../context/ThemeContext.jsx'
import { Sun, Moon, Wrench } from 'lucide-react'
import Breadcrumb from './Breadcrumb.jsx'

export default function TopBar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header
      className="flex items-center justify-between px-4 py-3 sticky top-0 z-10"
      style={{
        background: 'var(--bg-primary)',
        borderBottom: '0.5px solid var(--border)',
      }}
    >
      {/* Mobile: logo + título / Desktop: breadcrumb */}
      <div className="flex items-center gap-3">

        {/* Logo — solo visible en mobile */}
        <div className="flex items-center gap-3 md:hidden">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Wrench size={16} color="white" />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Taller Pro
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Panel de control
            </p>
          </div>
        </div>

        {/* Breadcrumb — solo visible en desktop */}
        <div className="hidden md:flex">
          <Breadcrumb />
        </div>
      </div>

      {/* Toggle de tema — solo en mobile, en desktop va en el sidebar */}
      <button
        onClick={toggleTheme}
        className="md:hidden w-9 h-9 rounded-full flex items-center justify-center"
        style={{
          background: 'var(--bg-tertiary)',
          border: '0.5px solid var(--border)',
          cursor: 'pointer',
        }}
        aria-label="Cambiar tema"
      >
        {theme === 'dark'
          ? <Sun size={16} color="var(--text-secondary)" />
          : <Moon size={16} color="var(--text-secondary)" />
        }
      </button>
    </header>
  )
}