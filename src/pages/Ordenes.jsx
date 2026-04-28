// ============================================================
// PÁGINA DE ÓRDENES DE TRABAJO
// ABM completo con toast y modal de confirmación
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, ClipboardList, User, Wrench, Calendar } from 'lucide-react'
import api          from '../api/axios.js'
import SearchBar    from '../components/ui/SearchBar.jsx'
import Modal        from '../components/ui/Modal.jsx'
import FormField    from '../components/ui/FormField.jsx'
import Input        from '../components/ui/Input.jsx'
import Button       from '../components/ui/Button.jsx'
import Badge        from '../components/ui/Badge.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate } from '../lib/utils.js'

const emptyForm = {
  cliente_id:             '',
  vehiculo_id:            '',
  mecanico_id:            '',
  estado_id:              1,
  descripcion_problema:   '',
  diagnostico:            '',
  fecha_ingreso:          new Date().toISOString().split('T')[0],
  fecha_entrega_estimada: '',
  kilometraje_ingreso:    '',
  observaciones:          '',
}

const estadoConfig = {
  1: { label: 'Pendiente',     color: 'amber'  },
  2: { label: 'En progreso',   color: 'blue'   },
  3: { label: 'Esp. repuesto', color: 'purple' },
  4: { label: 'Terminado',     color: 'green'  },
  5: { label: 'Entregado',     color: 'gray'   },
  6: { label: 'Cancelado',     color: 'red'    },
}

export default function Ordenes() {
  const { showToast } = useToast()

  const [ordenes,      setOrdenes]      = useState([])
  const [clientes,     setClientes]     = useState([])
  const [vehiculos,    setVehiculos]    = useState([])
  const [mecanicos,    setMecanicos]    = useState([])
  const [loading,      setLoading]      = useState(true)
  const [search,       setSearch]       = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editing,      setEditing]      = useState(null)
  const [form,         setForm]         = useState(emptyForm)
  const [errors,       setErrors]       = useState({})
  const [saving,       setSaving]       = useState(false)
  const [confirmOpen,  setConfirmOpen]  = useState(false)
  const [deletingId,   setDeletingId]   = useState(null)

  // Vehículos filtrados por cliente seleccionado
  const vehiculosFiltrados = vehiculos.filter(
    v => !form.cliente_id || v.cliente_id === form.cliente_id
  )

  // ── CARGAR DATOS ─────────────────────────────────────
  const fetchOrdenes = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search)       params.search = search
      if (filtroEstado) params.estado = filtroEstado
      const { data } = await api.get('/ordenes', { params })
      setOrdenes(data.data || [])
    } catch (err) {
      console.error('Error cargando órdenes:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchSelectores = async () => {
    try {
      const [c, v, m] = await Promise.all([
        api.get('/clientes'),
        api.get('/vehiculos'),
        api.get('/mecanicos'),
      ])
      setClientes(c.data.data  || [])
      setVehiculos(v.data.data || [])
      setMecanicos(m.data.data || [])
    } catch (err) {
      console.error('Error cargando selectores:', err)
    }
  }

  useEffect(() => { fetchSelectores() }, [])
  useEffect(() => { fetchOrdenes()    }, [search, filtroEstado])

  // ── MODAL ─────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (orden) => {
    setEditing(orden)
    setForm({
      cliente_id:             orden.cliente_id             || '',
      vehiculo_id:            orden.vehiculo_id            || '',
      mecanico_id:            orden.mecanico_id            || '',
      estado_id:              orden.estado_id              || 1,
      descripcion_problema:   orden.descripcion_problema   || '',
      diagnostico:            orden.diagnostico            || '',
      fecha_ingreso:          orden.fecha_ingreso          || '',
      fecha_entrega_estimada: orden.fecha_entrega_estimada || '',
      kilometraje_ingreso:    orden.kilometraje_ingreso    || '',
      observaciones:          orden.observaciones          || '',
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
    if (!form.cliente_id)                  errs.cliente_id           = 'Seleccioná un cliente'
    if (!form.vehiculo_id)                 errs.vehiculo_id          = 'Seleccioná un vehículo'
    if (!form.descripcion_problema.trim()) errs.descripcion_problema = 'Describí el problema'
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
        estado_id:              Number(form.estado_id),
        kilometraje_ingreso:    form.kilometraje_ingreso ? Number(form.kilometraje_ingreso) : null,
        mecanico_id:            form.mecanico_id         || null,
        fecha_entrega_estimada: form.fecha_entrega_estimada || null,
      }
      if (editing) {
        await api.put(`/ordenes/${editing.id}`, payload)
        showToast('Orden actualizada correctamente')
      } else {
        await api.post('/ordenes', payload)
        showToast('Orden creada correctamente')
      }
      handleClose()
      fetchOrdenes()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al guardar orden', 'error')
    } finally {
      setSaving(false)
    }
  }

  // ── CANCELAR ORDEN ────────────────────────────────────
  const handleDeleteClick = (id) => {
    setDeletingId(id)
    setConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/ordenes/${deletingId}`)
      showToast('Orden cancelada correctamente')
      fetchOrdenes()
    } catch (err) {
      showToast('Error al cancelar orden', 'error')
    } finally {
      setConfirmOpen(false)
      setDeletingId(null)
    }
  }

  const selectStyle = (hasError) => ({
    background: 'var(--bg-secondary)',
    border: `0.5px solid ${hasError ? '#E24B4A' : 'var(--border)'}`,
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
            Órdenes de trabajo
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {ordenes.length} en total
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} />
          Nueva
        </Button>
      </div>

      {/* ── BUSCADOR ───────────────────────────────────── */}
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por problema o diagnóstico..."
      />

      {/* ── FILTRO POR ESTADO ──────────────────────────── */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setFiltroEstado('')}
          className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium"
          style={{
            background: !filtroEstado ? '#185FA5' : 'var(--bg-primary)',
            color: !filtroEstado ? '#ffffff' : 'var(--text-secondary)',
            border: '0.5px solid var(--border)',
          }}
        >
          Todos
        </button>
        {Object.entries(estadoConfig).map(([id, { label }]) => (
          <button
            key={id}
            onClick={() => setFiltroEstado(filtroEstado === id ? '' : id)}
            className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium"
            style={{
              background: filtroEstado === id ? '#185FA5' : 'var(--bg-primary)',
              color: filtroEstado === id ? '#ffffff' : 'var(--text-secondary)',
              border: '0.5px solid var(--border)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── LISTA ──────────────────────────────────────── */}
      {loading ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Cargando...
        </div>
      ) : ordenes.length === 0 ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          No se encontraron órdenes
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {ordenes.map(orden => (
            <div
              key={orden.id}
              className="rounded-xl p-4 flex flex-col gap-3"
              style={{
                background: 'var(--bg-primary)',
                border: '0.5px solid var(--border)',
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: '#E6F1FB' }}
                  >
                    <ClipboardList size={18} color="#185FA5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {orden.vehiculos?.marca} {orden.vehiculos?.modelo}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {orden.vehiculos?.patente}
                    </p>
                  </div>
                </div>
                <Badge
                  label={estadoConfig[orden.estado_id]?.label || 'Pendiente'}
                  color={estadoConfig[orden.estado_id]?.color || 'amber'}
                />
              </div>

              {/* Descripción */}
              <p
                className="text-xs leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {orden.descripcion_problema}
              </p>

              {/* Datos secundarios */}
              <div
                className="flex flex-col gap-1.5 pt-2"
                style={{ borderTop: '0.5px solid var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <User size={12} style={{ color: 'var(--text-tertiary)' }} />
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {orden.clientes?.nombre} {orden.clientes?.apellido}
                  </span>
                </div>
                {orden.mecanicos && (
                  <div className="flex items-center gap-2">
                    <Wrench size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {orden.mecanicos.nombre}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar size={12} style={{ color: 'var(--text-tertiary)' }} />
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Ingreso: {formatDate(orden.fecha_ingreso)}
                    {orden.fecha_entrega_estimada &&
                      ` · Entrega: ${formatDate(orden.fecha_entrega_estimada)}`
                    }
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(orden)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => handleDeleteClick(orden.id)}>
                  Cancelar
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── MODAL CREAR / EDITAR ────────────────────────── */}
      <Modal
        open={modalOpen}
        onClose={handleClose}
        title={editing ? 'Editar orden' : 'Nueva orden de trabajo'}
      >
        <div className="flex flex-col gap-4">

          {/* Cliente */}
          <FormField label="Cliente *" error={errors.cliente_id}>
            <select
              value={form.cliente_id}
              onChange={e => setForm({
                ...form,
                cliente_id: e.target.value,
                vehiculo_id: '',
              })}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={selectStyle(errors.cliente_id)}
            >
              <option value="">Seleccioná un cliente</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.apellido}
                </option>
              ))}
            </select>
          </FormField>

          {/* Vehículo filtrado por cliente */}
          <FormField label="Vehículo *" error={errors.vehiculo_id}>
            <select
              value={form.vehiculo_id}
              onChange={e => setForm({ ...form, vehiculo_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={selectStyle(errors.vehiculo_id)}
              disabled={!form.cliente_id}
            >
              <option value="">
                {form.cliente_id ? 'Seleccioná un vehículo' : 'Primero elegí un cliente'}
              </option>
              {vehiculosFiltrados.map(v => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} — {v.patente}
                </option>
              ))}
            </select>
          </FormField>

          {/* Mecánico */}
          <FormField label="Mecánico">
            <select
              value={form.mecanico_id}
              onChange={e => setForm({ ...form, mecanico_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={selectStyle(false)}
            >
              <option value="">Sin asignar</option>
              {mecanicos.map(m => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>
          </FormField>

          {/* Estado — solo al editar */}
          {editing && (
            <FormField label="Estado">
              <select
                value={form.estado_id}
                onChange={e => setForm({ ...form, estado_id: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={selectStyle(false)}
              >
                {Object.entries(estadoConfig).map(([id, { label }]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </FormField>
          )}

          {/* Descripción del problema */}
          <FormField label="Descripción del problema *" error={errors.descripcion_problema}>
            <textarea
              value={form.descripcion_problema}
              onChange={e => setForm({ ...form, descripcion_problema: e.target.value })}
              placeholder="Describí el problema que reporta el cliente..."
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{
                background: 'var(--bg-secondary)',
                border: `0.5px solid ${errors.descripcion_problema ? '#E24B4A' : 'var(--border)'}`,
                color: 'var(--text-primary)',
              }}
            />
          </FormField>

          {/* Diagnóstico */}
          <FormField label="Diagnóstico">
            <textarea
              value={form.diagnostico}
              onChange={e => setForm({ ...form, diagnostico: e.target.value })}
              placeholder="Diagnóstico del mecánico (opcional)..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{
                background: 'var(--bg-secondary)',
                border: '0.5px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </FormField>

          {/* Fechas */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Fecha de ingreso">
              <Input
                type="date"
                value={form.fecha_ingreso}
                onChange={e => setForm({ ...form, fecha_ingreso: e.target.value })}
              />
            </FormField>
            <FormField label="Entrega estimada">
              <Input
                type="date"
                value={form.fecha_entrega_estimada}
                onChange={e => setForm({ ...form, fecha_entrega_estimada: e.target.value })}
              />
            </FormField>
          </div>

          {/* Kilometraje */}
          <FormField label="Kilometraje al ingreso">
            <Input
              type="number"
              value={form.kilometraje_ingreso}
              onChange={e => setForm({ ...form, kilometraje_ingreso: e.target.value })}
              placeholder="Ej: 95000"
            />
          </FormField>

          {/* Botones */}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" fullWidth onClick={handleClose}>
              Cancelar
            </Button>
            <Button fullWidth onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear orden'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── CONFIRM MODAL ──────────────────────────────── */}
      <ConfirmModal
        open={confirmOpen}
        title="Cancelar orden"
        message="¿Estás seguro? La orden pasará al estado Cancelado."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
      />

    </div>
  )
}