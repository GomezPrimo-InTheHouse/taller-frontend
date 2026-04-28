// ============================================================
// PÁGINA DE MATERIALES
// ABM completo con toast y modal de confirmación
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, Package, AlertTriangle } from 'lucide-react'
import api          from '../api/axios.js'
import SearchBar    from '../components/ui/SearchBar.jsx'
import Modal        from '../components/ui/Modal.jsx'
import FormField    from '../components/ui/FormField.jsx'
import Input        from '../components/ui/Input.jsx'
import Button       from '../components/ui/Button.jsx'
import Badge        from '../components/ui/Badge.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatMoney } from '../lib/utils.js'

const emptyForm = {
  categoria_id:  '',
  nombre:        '',
  descripcion:   '',
  unidad:        'unidad',
  precio_costo:  '',
  precio_venta:  '',
  stock_actual:  '',
  stock_minimo:  '',
}

const categorias = [
  { id: 1, nombre: 'Frenos'            },
  { id: 2, nombre: 'Motor'             },
  { id: 3, nombre: 'Electricidad'      },
  { id: 4, nombre: 'Suspensión'        },
  { id: 5, nombre: 'Lubricantes'       },
  { id: 6, nombre: 'Filtros'           },
  { id: 7, nombre: 'Correas y cadenas' },
]

const unidades = ['unidad', 'juego', 'litro', 'metro', 'kg', 'par']

export default function Materiales() {
  const { showToast } = useToast()

  const [materiales,  setMateriales]  = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [modalOpen,   setModalOpen]   = useState(false)
  const [editing,     setEditing]     = useState(null)
  const [form,        setForm]        = useState(emptyForm)
  const [errors,      setErrors]      = useState({})
  const [saving,      setSaving]      = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deletingId,  setDeletingId]  = useState(null)

  // Margen calculado en tiempo real
  const margen = form.precio_costo && form.precio_venta
    ? Math.round(
        ((Number(form.precio_venta) - Number(form.precio_costo))
        / Number(form.precio_costo)) * 100
      )
    : 0

  // ── CARGAR DATOS ─────────────────────────────────────
  const fetchMateriales = async () => {
    setLoading(true)
    try {
      const params = search ? { search } : {}
      const { data } = await api.get('/materiales', { params })
      setMateriales(data.data || [])
    } catch (err) {
      console.error('Error cargando materiales:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchMateriales() }, [search])

  // ── MODAL ─────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (material) => {
    setEditing(material)
    setForm({
      categoria_id:  material.categoria_id  || '',
      nombre:        material.nombre        || '',
      descripcion:   material.descripcion   || '',
      unidad:        material.unidad        || 'unidad',
      precio_costo:  material.precio_costo  || '',
      precio_venta:  material.precio_venta  || '',
      stock_actual:  material.stock_actual  || '',
      stock_minimo:  material.stock_minimo  || '',
    })
    setErrors({})
    setModalOpen(true)
  }

  const handleClose = () => {
    setModalOpen(false)
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
  }

  // ── VALIDACIÓN ────────────────────────────────────────
  const validate = () => {
    const errs = {}
    if (!form.nombre.trim()) errs.nombre = 'El nombre es obligatorio'
    if (!form.precio_venta || Number(form.precio_venta) < 0) {
      errs.precio_venta = 'Ingresá un precio válido'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // ── GUARDAR ───────────────────────────────────────────
  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        ...form,
        categoria_id:  form.categoria_id ? Number(form.categoria_id) : null,
        precio_costo:  Number(form.precio_costo)  || 0,
        precio_venta:  Number(form.precio_venta)  || 0,
        stock_actual:  Number(form.stock_actual)  || 0,
        stock_minimo:  Number(form.stock_minimo)  || 0,
      }
      if (editing) {
        await api.put(`/materiales/${editing.id}`, payload)
        showToast('Material actualizado correctamente')
      } else {
        await api.post('/materiales', payload)
        showToast('Material creado correctamente')
      }
      handleClose()
      fetchMateriales()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al guardar material', 'error')
    } finally {
      setSaving(false)
    }
  }

  // ── ELIMINAR ──────────────────────────────────────────
  const handleDeleteClick = (id) => {
    setDeletingId(id)
    setConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/materiales/${deletingId}`)
      showToast('Material eliminado correctamente')
      fetchMateriales()
    } catch (err) {
      showToast('Error al eliminar material', 'error')
    } finally {
      setConfirmOpen(false)
      setDeletingId(null)
    }
  }

  const selectStyle = () => ({
    background: 'var(--bg-secondary)',
    border: '0.5px solid var(--border)',
    color: 'var(--text-primary)',
  })

  return (
    <div className="p-4 flex flex-col gap-4">

      {/* ── HEADER ─────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-lg font-medium"
            style={{ color: 'var(--text-primary)' }}
          >
            Materiales
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {materiales.length} en stock
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} />
          Nuevo
        </Button>
      </div>

      {/* ── BUSCADOR ───────────────────────────────────── */}
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por nombre o descripción..."
      />

      {/* ── LISTA ──────────────────────────────────────── */}
      {loading ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Cargando...
        </div>
      ) : materiales.length === 0 ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          No se encontraron materiales
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {materiales.map(material => {
            const stockBajo = material.stock_actual <= material.stock_minimo

            return (
              <div
                key={material.id}
                className="rounded-xl p-4 flex flex-col gap-3"
                style={{
                  background: 'var(--bg-primary)',
                  border: `0.5px solid ${stockBajo ? '#F09595' : 'var(--border)'}`,
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: stockBajo ? '#FCEBEB' : '#EAF3DE' }}
                    >
                      {stockBajo
                        ? <AlertTriangle size={18} color="#A32D2D" strokeWidth={1.5} />
                        : <Package size={18} color="#3B6D11" strokeWidth={1.5} />
                      }
                    </div>
                    <div>
                      <p
                        className="text-sm font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {material.nombre}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                        {material.categorias_material?.nombre || 'Sin categoría'}
                      </p>
                    </div>
                  </div>
                  <Badge
                    label={stockBajo ? 'Stock bajo' : 'En stock'}
                    color={stockBajo ? 'red' : 'green'}
                  />
                </div>

                {/* Precios y stock */}
                <div
                  className="grid grid-cols-3 gap-2 pt-2"
                  style={{ borderTop: '0.5px solid var(--border)' }}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      Costo
                    </span>
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {formatMoney(material.precio_costo)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      Venta
                    </span>
                    <span className="text-xs font-medium" style={{ color: '#185FA5' }}>
                      {formatMoney(material.precio_venta)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      Stock
                    </span>
                    <span
                      className="text-xs font-medium"
                      style={{ color: stockBajo ? '#A32D2D' : 'var(--text-primary)' }}
                    >
                      {material.stock_actual} {material.unidad}
                    </span>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => openEdit(material)}>
                    Editar
                  </Button>
                  <Button variant="danger" onClick={() => handleDeleteClick(material.id)}>
                    Eliminar
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── MODAL CREAR / EDITAR ────────────────────────── */}
      <Modal
        open={modalOpen}
        onClose={handleClose}
        title={editing ? 'Editar material' : 'Nuevo material'}
      >
        <div className="flex flex-col gap-4">

          {/* Nombre */}
          <FormField label="Nombre *" error={errors.nombre}>
            <Input
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej: Pastillas de freno Ford Ranger"
              error={errors.nombre}
            />
          </FormField>

          {/* Categoría y unidad */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Categoría">
              <select
                value={form.categoria_id}
                onChange={e => setForm({ ...form, categoria_id: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={selectStyle()}
              >
                <option value="">Sin categoría</option>
                {categorias.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Unidad">
              <select
                value={form.unidad}
                onChange={e => setForm({ ...form, unidad: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={selectStyle()}
              >
                {unidades.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </FormField>
          </div>

          {/* Precios */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Precio costo">
              <Input
                type="number"
                value={form.precio_costo}
                onChange={e => setForm({ ...form, precio_costo: e.target.value })}
                placeholder="0"
              />
            </FormField>
            <FormField label="Precio venta *" error={errors.precio_venta}>
              <Input
                type="number"
                value={form.precio_venta}
                onChange={e => setForm({ ...form, precio_venta: e.target.value })}
                placeholder="0"
                error={errors.precio_venta}
              />
            </FormField>
          </div>

          {/* Margen calculado */}
          {margen !== 0 && (
            <div
              className="flex justify-between items-center px-3 py-2 rounded-xl"
              style={{ background: margen > 0 ? '#EAF3DE' : '#FCEBEB' }}
            >
              <span
                className="text-xs font-medium"
                style={{ color: margen > 0 ? '#27500A' : '#791F1F' }}
              >
                Margen
              </span>
              <span
                className="text-sm font-medium"
                style={{ color: margen > 0 ? '#27500A' : '#791F1F' }}
              >
                {margen}%
              </span>
            </div>
          )}

          {/* Stock */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Stock actual">
              <Input
                type="number"
                value={form.stock_actual}
                onChange={e => setForm({ ...form, stock_actual: e.target.value })}
                placeholder="0"
              />
            </FormField>
            <FormField label="Stock mínimo">
              <Input
                type="number"
                value={form.stock_minimo}
                onChange={e => setForm({ ...form, stock_minimo: e.target.value })}
                placeholder="0"
              />
            </FormField>
          </div>

          {/* Descripción */}
          <FormField label="Descripción">
            <textarea
              value={form.descripcion}
              onChange={e => setForm({ ...form, descripcion: e.target.value })}
              placeholder="Descripción opcional..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{
                background: 'var(--bg-secondary)',
                border: '0.5px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </FormField>

          {/* Botones */}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" fullWidth onClick={handleClose}>
              Cancelar
            </Button>
            <Button fullWidth onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear material'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── CONFIRM MODAL ──────────────────────────────── */}
      <ConfirmModal
        open={confirmOpen}
        title="Eliminar material"
        message="¿Estás seguro? El material quedará inactivo."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
      />

    </div>
  )
}