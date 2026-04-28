// ============================================================
// PÁGINA DE VEHÍCULOS
// ABM completo con toast y modal de confirmación
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, Car, Hash, Calendar, Gauge } from 'lucide-react'
import api          from '../api/axios.js'
import SearchBar    from '../components/ui/SearchBar.jsx'
import Modal        from '../components/ui/Modal.jsx'
import FormField    from '../components/ui/FormField.jsx'
import Input        from '../components/ui/Input.jsx'
import Button       from '../components/ui/Button.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { useToast } from '../context/ToastContext.jsx'

const emptyForm = {
  cliente_id:    '',
  patente:       '',
  marca:         '',
  modelo:        '',
  anio:          '',
  color:         '',
  kilometraje:   '',
  numero_motor:  '',
  observaciones: '',
}

export default function Vehiculos() {
  const { showToast } = useToast()

  const [vehiculos,   setVehiculos]   = useState([])
  const [clientes,    setClientes]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [modalOpen,   setModalOpen]   = useState(false)
  const [editing,     setEditing]     = useState(null)
  const [form,        setForm]        = useState(emptyForm)
  const [errors,      setErrors]      = useState({})
  const [saving,      setSaving]      = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deletingId,  setDeletingId]  = useState(null)

  // ── CARGAR DATOS ─────────────────────────────────────
  const fetchVehiculos = async () => {
    setLoading(true)
    try {
      const params = search ? { search } : {}
      const { data } = await api.get('/vehiculos', { params })
      setVehiculos(data.data || [])
    } catch (err) {
      console.error('Error cargando vehículos:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchClientes = async () => {
    try {
      const { data } = await api.get('/clientes')
      setClientes(data.data || [])
    } catch (err) {
      console.error('Error cargando clientes:', err)
    }
  }

  useEffect(() => { fetchClientes() }, [])
  useEffect(() => { fetchVehiculos() }, [search])

  // ── MODAL ─────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (vehiculo) => {
    setEditing(vehiculo)
    setForm({
      cliente_id:    vehiculo.cliente_id    || '',
      patente:       vehiculo.patente       || '',
      marca:         vehiculo.marca         || '',
      modelo:        vehiculo.modelo        || '',
      anio:          vehiculo.anio          || '',
      color:         vehiculo.color         || '',
      kilometraje:   vehiculo.kilometraje   || '',
      numero_motor:  vehiculo.numero_motor  || '',
      observaciones: vehiculo.observaciones || '',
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
    if (!form.cliente_id)     errs.cliente_id = 'Seleccioná un cliente'
    if (!form.patente.trim()) errs.patente    = 'La patente es obligatoria'
    if (!form.marca.trim())   errs.marca      = 'La marca es obligatoria'
    if (!form.modelo.trim())  errs.modelo     = 'El modelo es obligatorio'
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
        anio:        form.anio        ? Number(form.anio)        : null,
        kilometraje: form.kilometraje ? Number(form.kilometraje) : null,
      }
      if (editing) {
        await api.put(`/vehiculos/${editing.id}`, payload)
        showToast('Vehículo actualizado correctamente')
      } else {
        await api.post('/vehiculos', payload)
        showToast('Vehículo creado correctamente')
      }
      handleClose()
      fetchVehiculos()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al guardar vehículo', 'error')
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
      await api.delete(`/vehiculos/${deletingId}`)
      showToast('Vehículo eliminado correctamente')
      fetchVehiculos()
    } catch (err) {
      showToast('Error al eliminar vehículo', 'error')
    } finally {
      setConfirmOpen(false)
      setDeletingId(null)
    }
  }

  return (
    <div className="p-4 flex flex-col gap-4">

      {/* ── HEADER ─────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-lg font-medium"
            style={{ color: 'var(--text-primary)' }}
          >
            Vehículos
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {vehiculos.length} registrados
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
        placeholder="Buscar por patente, marca o modelo..."
      />

      {/* ── LISTA ──────────────────────────────────────── */}
      {loading ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Cargando...
        </div>
      ) : vehiculos.length === 0 ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          No se encontraron vehículos
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {vehiculos.map(vehiculo => (
            <div
              key={vehiculo.id}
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
                    style={{ background: '#FAEEDA' }}
                  >
                    <Car size={18} color="#854F0B" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {vehiculo.marca} {vehiculo.modelo}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {vehiculo.clientes?.nombre} {vehiculo.clientes?.apellido}
                    </p>
                  </div>
                </div>
                <span
                  className="text-xs font-medium px-2 py-1 rounded-lg flex-shrink-0"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {vehiculo.patente}
                </span>
              </div>

              {/* Datos */}
              <div
                className="grid grid-cols-3 gap-2 pt-2"
                style={{ borderTop: '0.5px solid var(--border)' }}
              >
                {vehiculo.anio && (
                  <div className="flex items-center gap-1.5">
                    <Calendar size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {vehiculo.anio}
                    </span>
                  </div>
                )}
                {vehiculo.kilometraje && (
                  <div className="flex items-center gap-1.5">
                    <Gauge size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {vehiculo.kilometraje.toLocaleString('es-AR')} km
                    </span>
                  </div>
                )}
                {vehiculo.color && (
                  <div className="flex items-center gap-1.5">
                    <Hash size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {vehiculo.color}
                    </span>
                  </div>
                )}
              </div>

              {/* Acciones */}
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(vehiculo)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => handleDeleteClick(vehiculo.id)}>
                  Eliminar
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
        title={editing ? 'Editar vehículo' : 'Nuevo vehículo'}
      >
        <div className="flex flex-col gap-4">

          {/* Cliente */}
          <FormField label="Cliente *" error={errors.cliente_id}>
            <select
              value={form.cliente_id}
              onChange={e => setForm({ ...form, cliente_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{
                background: 'var(--bg-secondary)',
                border: `0.5px solid ${errors.cliente_id ? '#E24B4A' : 'var(--border)'}`,
                color: 'var(--text-primary)',
              }}
            >
              <option value="">Seleccioná un cliente</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.apellido}
                </option>
              ))}
            </select>
          </FormField>

          {/* Patente */}
          <FormField label="Patente *" error={errors.patente}>
            <Input
              value={form.patente}
              onChange={e => setForm({ ...form, patente: e.target.value.toUpperCase() })}
              placeholder="Ej: AB123CD"
              error={errors.patente}
            />
          </FormField>

          {/* Marca y modelo */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Marca *" error={errors.marca}>
              <Input
                value={form.marca}
                onChange={e => setForm({ ...form, marca: e.target.value })}
                placeholder="Ford"
                error={errors.marca}
              />
            </FormField>
            <FormField label="Modelo *" error={errors.modelo}>
              <Input
                value={form.modelo}
                onChange={e => setForm({ ...form, modelo: e.target.value })}
                placeholder="Ranger"
                error={errors.modelo}
              />
            </FormField>
          </div>

          {/* Año, color y km */}
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Año">
              <Input
                type="number"
                value={form.anio}
                onChange={e => setForm({ ...form, anio: e.target.value })}
                placeholder="2020"
              />
            </FormField>
            <FormField label="Color">
              <Input
                value={form.color}
                onChange={e => setForm({ ...form, color: e.target.value })}
                placeholder="Blanco"
              />
            </FormField>
            <FormField label="Km">
              <Input
                type="number"
                value={form.kilometraje}
                onChange={e => setForm({ ...form, kilometraje: e.target.value })}
                placeholder="95000"
              />
            </FormField>
          </div>

          {/* Número de motor */}
          <FormField label="Número de motor">
            <Input
              value={form.numero_motor}
              onChange={e => setForm({ ...form, numero_motor: e.target.value })}
              placeholder="Opcional"
            />
          </FormField>

          {/* Observaciones */}
          <FormField label="Observaciones">
            <textarea
              value={form.observaciones}
              onChange={e => setForm({ ...form, observaciones: e.target.value })}
              placeholder="Observaciones adicionales..."
              rows={3}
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
              {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear vehículo'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── CONFIRM MODAL ──────────────────────────────── */}
      <ConfirmModal
        open={confirmOpen}
        title="Eliminar vehículo"
        message="¿Estás seguro? El vehículo quedará inactivo."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
      />

    </div>
  )
}