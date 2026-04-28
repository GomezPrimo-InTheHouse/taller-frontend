// ============================================================
// CARRITO DE MATERIALES
// Se usa en el paso 2 del modal de presupuesto
// ============================================================

import { useState, useEffect } from 'react'
import { Search, Plus, Minus, Trash2, Package } from 'lucide-react'
import api from '../../api/axios.js'
import { formatMoney } from '../../lib/utils.js'

export default function MaterialCarrito({ presupuestoId, onTotalChange }) {
  const [carrito,    setCarrito]    = useState([])
  const [search,     setSearch]     = useState('')
  const [resultados, setResultados] = useState([])
  const [loading,    setLoading]    = useState(false)
  const [precios,    setPrecios]    = useState({})

  // ── CARGAR CARRITO ────────────────────────────────────
  const fetchCarrito = async () => {
    if (!presupuestoId) return
    setLoading(true)
    try {
      const { data } = await api.get(`/detalle-presupuesto/${presupuestoId}`)
      const items = data.data || []
      setCarrito(items)
      // Inicializamos estado local de precios
      const init = {}
      items.forEach(i => { init[i.id] = i.precio_unitario })
      setPrecios(init)
    } catch (err) {
      console.error('Error cargando carrito:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setCarrito([])
    setPrecios({})
    fetchCarrito()
  }, [presupuestoId])

  // ── NOTIFICAR TOTAL AL PADRE ──────────────────────────
  useEffect(() => {
    const total = carrito.reduce(
      (acc, item) =>
        acc + Number(item.cantidad) * Number(precios[item.id] ?? item.precio_unitario),
      0
    )
    onTotalChange?.(total)
  }, [carrito, precios])

  // ── BUSCAR MATERIALES CON DEBOUNCE ────────────────────
  useEffect(() => {
    if (!search.trim()) { setResultados([]); return }
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get('/materiales', { params: { search } })
        setResultados(data.data || [])
      } catch (err) {
        console.error('Error buscando materiales:', err)
      }
    }, 300)
    return () => clearTimeout(t)
  }, [search])

  // ── AGREGAR ───────────────────────────────────────────
  const handleAgregar = async (material) => {
    try {
      await api.post('/detalle-presupuesto', {
        presupuesto_id:  presupuestoId,
        material_id:     material.id,
        cantidad:        1,
        precio_unitario: material.precio_venta,
      })
      setSearch('')
      setResultados([])
      fetchCarrito()
    } catch (err) {
      console.error('Error agregando material:', err)
    }
  }

  // ── CAMBIAR CANTIDAD ──────────────────────────────────
  const handleCantidad = async (item, delta) => {
  const nueva = Number(item.cantidad) + delta
  if (nueva <= 0) { handleEliminar(item.id); return }

  setCarrito(prev =>
    prev.map(i => i.id === item.id ? { ...i, cantidad: nueva } : i)
  )

  try {
    await api.put(`/detalle-presupuesto/${item.id}`, {
      cantidad:        nueva,
      precio_unitario: Number(precios[item.id] ?? item.precio_unitario),
      presupuesto_id:  presupuestoId, // ← agregamos esto
    })
  } catch (err) {
    console.error('Error actualizando cantidad:', err)
    fetchCarrito()
  }
}

  // ── CAMBIAR PRECIO ────────────────────────────────────
  const handlePrecioBlur = async (item, valor) => {
  const precio = Number(valor)
  if (!precio || precio < 0) return
  setPrecios(prev => ({ ...prev, [item.id]: precio }))
  try {
    await api.put(`/detalle-presupuesto/${item.id}`, {
      cantidad:        Number(item.cantidad),
      precio_unitario: precio,
      presupuesto_id:  presupuestoId, // ← agregamos esto
    })
  } catch (err) {
    console.error('Error actualizando precio:', err)
  }
}

  // ── ELIMINAR ──────────────────────────────────────────
  const handleEliminar = async (id) => {
  setCarrito(prev => prev.filter(i => i.id !== id))
  setPrecios(prev => { const p = { ...prev }; delete p[id]; return p })
  try {
    // Pasamos presupuesto_id como query param
    await api.delete(`/detalle-presupuesto/${id}`, {
      params: { presupuesto_id: presupuestoId } // ← agregamos esto
    })
  } catch (err) {
    console.error('Error eliminando material:', err)
    fetchCarrito()
  }
}

  const totalCarrito = carrito.reduce(
    (acc, item) =>
      acc + Number(item.cantidad) * Number(precios[item.id] ?? item.precio_unitario),
    0
  )

  return (
    <div className="flex flex-col gap-3">

      {/* ── BUSCADOR ── */}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--text-tertiary)' }}
        />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar material para agregar..."
          className="w-full pl-8 pr-3 py-2 rounded-xl text-xs outline-none"
          style={{
            background: 'var(--bg-secondary)',
            border: '0.5px solid var(--border)',
            color: 'var(--text-primary)',
          }}
        />

        {/* Dropdown de resultados */}
        {resultados.length > 0 && (
          <div
            className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden z-20"
            style={{
              background: 'var(--bg-primary)',
              border: '0.5px solid var(--border)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
            }}
          >
            {resultados.slice(0, 5).map(m => (
              <button
                key={m.id}
                onClick={() => handleAgregar(m)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left"
                style={{ borderBottom: '0.5px solid var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <Package size={14} style={{ color: 'var(--text-tertiary)' }} />
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                      {m.nombre}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      Stock: {m.stock_actual} {m.unidad}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium" style={{ color: '#185FA5' }}>
                    {formatMoney(m.precio_venta)}
                  </p>
                  <div className="flex items-center gap-1 justify-end" style={{ color: '#185FA5' }}>
                    <Plus size={10} />
                    <span className="text-xs">Agregar</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── LISTA DEL CARRITO ── */}
      {loading ? (
        <p className="text-xs text-center py-3" style={{ color: 'var(--text-tertiary)' }}>
          Cargando...
        </p>
      ) : carrito.length === 0 ? (
        <div
          className="text-center py-4 rounded-xl text-xs"
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
        >
          No hay materiales agregados
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {carrito.map(item => (
            <div
              key={item.id}
              className="rounded-xl p-3 flex flex-col gap-2"
              style={{
                background: 'var(--bg-secondary)',
                border: '0.5px solid var(--border)',
              }}
            >
              {/* Nombre y eliminar */}
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                    {item.materiales?.nombre}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {item.materiales?.unidad}
                  </p>
                </div>
                <button onClick={() => handleEliminar(item.id)}>
                  <Trash2 size={14} color="#A32D2D" />
                </button>
              </div>

              {/* Cantidad + precio + subtotal */}
              <div className="flex items-center gap-2">
                {/* Controles de cantidad */}
                <div
                  className="flex items-center gap-2 rounded-lg px-2 py-1 flex-shrink-0"
                  style={{
                    background: 'var(--bg-primary)',
                    border: '0.5px solid var(--border)',
                  }}
                >
                  <button
                    onClick={() => handleCantidad(item, -1)}
                    className="w-5 h-5 flex items-center justify-center"
                  >
                    <Minus size={12} style={{ color: 'var(--text-secondary)' }} />
                  </button>
                  <span
                    className="text-xs font-medium w-5 text-center"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.cantidad}
                  </span>
                  <button
                    onClick={() => handleCantidad(item, 1)}
                    className="w-5 h-5 flex items-center justify-center"
                  >
                    <Plus size={12} style={{ color: 'var(--text-secondary)' }} />
                  </button>
                </div>

                {/* Precio editable */}
                <div className="flex items-center gap-1 flex-1">
                  <span className="text-xs flex-shrink-0" style={{ color: 'var(--text-tertiary)' }}>
                    $
                  </span>
                  <input
                    type="number"
                    value={precios[item.id] ?? item.precio_unitario}
                    onChange={e =>
                      setPrecios(prev => ({ ...prev, [item.id]: e.target.value }))
                    }
                    onBlur={e => handlePrecioBlur(item, e.target.value)}
                    className="flex-1 px-2 py-1 rounded-lg text-xs outline-none text-right"
                    style={{
                      background: 'var(--bg-primary)',
                      border: '0.5px solid var(--border)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {/* Subtotal */}
                <span className="text-xs font-medium flex-shrink-0" style={{ color: '#185FA5' }}>
                  {formatMoney(
                    Number(item.cantidad) * Number(precios[item.id] ?? item.precio_unitario)
                  )}
                </span>
              </div>
            </div>
          ))}

          {/* Total carrito */}
          <div
            className="flex justify-between items-center px-3 py-2 rounded-xl"
            style={{ background: '#E6F1FB' }}
          >
            <span className="text-xs font-medium" style={{ color: '#0C447C' }}>
              Total materiales
            </span>
            <span className="text-sm font-medium" style={{ color: '#0C447C' }}>
              {formatMoney(totalCarrito)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}