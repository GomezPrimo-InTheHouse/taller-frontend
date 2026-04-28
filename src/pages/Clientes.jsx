// ============================================================
// PÁGINA DE CLIENTES
// ABM completo con toast y modal de confirmación
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, Phone, Mail, MapPin, CreditCard } from 'lucide-react'
import api          from '../api/axios.js'
import SearchBar    from '../components/ui/SearchBar.jsx'
import Modal        from '../components/ui/Modal.jsx'
import FormField    from '../components/ui/FormField.jsx'
import Input        from '../components/ui/Input.jsx'
import Button       from '../components/ui/Button.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate } from '../lib/utils.js'

const emptyForm = {
  nombre:    '',
  apellido:  '',
  celular:   '',
  email:     '',
  direccion: '',
  dni:       '',
}

export default function Clientes() {
  const { showToast } = useToast()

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

  // ── CARGAR CLIENTES ──────────────────────────────────
  const fetchClientes = async () => {
    setLoading(true)
    try {
      const params = search ? { search } : {}
      const { data } = await api.get('/clientes', { params })
      setClientes(data.data || [])
    } catch (err) {
      console.error('Error cargando clientes:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchClientes() }, [search])

  // ── MODAL ─────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (cliente) => {
    setEditing(cliente)
    setForm({
      nombre:    cliente.nombre    || '',
      apellido:  cliente.apellido  || '',
      celular:   cliente.celular   || cliente.telefono || '',
      email:     cliente.email     || '',
      direccion: cliente.direccion || '',
      dni:       cliente.dni       || '',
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
    if (!form.nombre.trim())   errs.nombre   = 'El nombre es obligatorio'
    if (!form.apellido.trim()) errs.apellido = 'El apellido es obligatorio'
    if (!form.celular.trim())  errs.celular  = 'El celular es obligatorio'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Email inválido'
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
        nombre:    form.nombre.trim(),
        apellido:  form.apellido.trim(),
        telefono:  form.celular.trim(), // backend usa telefono
        email:     form.email     || null,
        direccion: form.direccion || null,
        dni:       form.dni       || null,
      }
      if (editing) {
        await api.put(`/clientes/${editing.id}`, payload)
        showToast('Cliente actualizado correctamente')
      } else {
        await api.post('/clientes', payload)
        showToast('Cliente creado correctamente')
      }
      handleClose()
      fetchClientes()
    } catch (err) {
      console.error('Error guardando cliente:', err)
      showToast(err.response?.data?.error || 'Error al guardar cliente', 'error')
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
      await api.delete(`/clientes/${deletingId}`)
      showToast('Cliente eliminado correctamente')
      fetchClientes()
    } catch (err) {
      console.error('Error eliminando cliente:', err)
      showToast('Error al eliminar cliente', 'error')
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
            Clientes
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {clientes.length} registrados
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
        placeholder="Buscar por nombre, apellido o celular..."
      />

      {/* ── LISTA ──────────────────────────────────────── */}
      {loading ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Cargando...
        </div>
      ) : clientes.length === 0 ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          No se encontraron clientes
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {clientes.map(cliente => (
            <div
              key={cliente.id}
              className="rounded-xl p-4 flex flex-col gap-3"
              style={{
                background: 'var(--bg-primary)',
                border: '0.5px solid var(--border)',
              }}
            >
              {/* Avatar y nombre */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0"
                    style={{ background: '#E6F1FB', color: '#0C447C' }}
                  >
                    {(cliente.nombre?.[0] || '').toUpperCase()}
                    {(cliente.apellido?.[0] || '').toUpperCase()}
                  </div>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {cliente.nombre} {cliente.apellido}
                    </p>
                    {cliente.dni && (
                      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                        DNI {cliente.dni}
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  {formatDate(cliente.created_at)}
                </span>
              </div>

              {/* Datos de contacto */}
              <div
                className="flex flex-col gap-1.5 pt-2"
                style={{ borderTop: '0.5px solid var(--border)' }}
              >
                {(cliente.telefono || cliente.celular) && (
                  <div className="flex items-center gap-2">
                    <Phone size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {cliente.celular || cliente.telefono}
                    </span>
                  </div>
                )}
                {cliente.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {cliente.email}
                    </span>
                  </div>
                )}
                {cliente.direccion && (
                  <div className="flex items-center gap-2">
                    <MapPin size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {cliente.direccion}
                    </span>
                  </div>
                )}
                {cliente.vehiculos?.length > 0 && (
                  <div className="flex items-center gap-2">
                    <CreditCard size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {cliente.vehiculos.length} vehículo{cliente.vehiculos.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>

              {/* Acciones */}
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(cliente)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => handleDeleteClick(cliente.id)}>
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
        title={editing ? 'Editar cliente' : 'Nuevo cliente'}
      >
        <div className="flex flex-col gap-4">

          {/* Nombre y apellido en fila */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Nombre *" error={errors.nombre}>
              <Input
                value={form.nombre}
                onChange={e => setForm({ ...form, nombre: e.target.value })}
                placeholder="Juan"
                error={errors.nombre}
              />
            </FormField>
            <FormField label="Apellido *" error={errors.apellido}>
              <Input
                value={form.apellido}
                onChange={e => setForm({ ...form, apellido: e.target.value })}
                placeholder="García"
                error={errors.apellido}
              />
            </FormField>
          </div>

          {/* Celular — obligatorio */}
          <FormField label="Celular *" error={errors.celular}>
            <Input
              value={form.celular}
              onChange={e => setForm({ ...form, celular: e.target.value })}
              placeholder="Ej: 3534123456"
              type="tel"
              error={errors.celular}
            />
          </FormField>

          {/* Separador opcional */}
          <div className="flex items-center gap-3">
            <div style={{ flex: 1, height: '0.5px', background: 'var(--border)' }} />
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
              Datos opcionales
            </span>
            <div style={{ flex: 1, height: '0.5px', background: 'var(--border)' }} />
          </div>

          {/* Email */}
          <FormField label="Email" error={errors.email}>
            <Input
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="juan@gmail.com"
              type="email"
              error={errors.email}
            />
          </FormField>

          {/* Dirección */}
          <FormField label="Dirección">
            <Input
              value={form.direccion}
              onChange={e => setForm({ ...form, direccion: e.target.value })}
              placeholder="San Martín 456, Villa María"
            />
          </FormField>

          {/* DNI */}
          <FormField label="DNI">
            <Input
              value={form.dni}
              onChange={e => setForm({ ...form, dni: e.target.value })}
              placeholder="28456789"
            />
          </FormField>

          {/* Botones */}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" fullWidth onClick={handleClose}>
              Cancelar
            </Button>
            <Button fullWidth onClick={handleSave} disabled={saving}>
              {saving
                ? 'Guardando...'
                : editing ? 'Guardar cambios' : 'Crear cliente'
              }
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── CONFIRM MODAL ──────────────────────────────── */}
      <ConfirmModal
        open={confirmOpen}
        title="Eliminar cliente"
        message="¿Estás seguro? El cliente quedará inactivo y no aparecerá en el sistema."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
      />

    </div>
  )
}