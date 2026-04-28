import { Search, X } from 'lucide-react'

export default function SearchBar({ value, onChange, placeholder = 'Buscar...' }) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2"
        style={{ color: 'var(--text-tertiary)' }}
      />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-9 py-2.5 rounded-xl text-sm outline-none"
        style={{
          background: 'var(--bg-primary)',
          border: '0.5px solid var(--border)',
          color: 'var(--text-primary)',
        }}
      />
      {/* Botón para limpiar la búsqueda */}
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2"
        >
          <X size={14} style={{ color: 'var(--text-tertiary)' }} />
        </button>
      )}
    </div>
  )
}