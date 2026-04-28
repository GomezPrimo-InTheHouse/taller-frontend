// ============================================================
// PÁGINA DE MECÁNICOS
// ABM completo con toast y modal de confirmación
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, Phone } from 'lucide-react'
import api          from '../api/axios.js'
import SearchBar    from '../components/ui/SearchBar.jsx'
import Modal        from '../components/ui/Modal.jsx'
import FormField    from '../components/ui/FormField.jsx'
import Input        from '../components/ui/Input.jsx'
import Button       from '../components/ui/Button.jsx'
import Badge        from '../components/ui/Badge.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { useToast } from '../context/ToastContext.jsx'

const emptyForm = {
  nombre:       '',
  telefono:     '',
  especialidad: '',
}

export default function Mecanicos() {
  const { showToast } = useToast()

  const [mecanicos,   setMecanicos]   = useState([])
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
  const fetchMecanicos = async () => {
    setLoading(true)
    try {
      const params = search ? { search } : {}
      const { data } = await api.get('/mecanicos', { params })
      setMecanicos(data.data || [])
    } catch (err) {
      console.error('Error cargando mecánicos:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchMecanicos() }, [search])

  // ── MODAL ─────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (mecanico) => {
    setEditing(mecanico)
    setForm({
      nombre:       mecanico.nombre       || '',
      telefono:     mecanico.telefono     || '',
      especialidad: mecanico.especialidad || '',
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
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // ── GUARDAR ───────────────────────────────────────────
  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/mecanicos/${editing.id}`, form)
        showToast('Mecánico actualizado correctamente')
      } else {
        await api.post('/mecanicos', form)
        showToast('Mecánico creado correctamente')
      }
      handleClose()
      fetchMecanicos()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al guardar mecánico', 'error')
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
      await api.delete(`/mecanicos/${deletingId}`)
      showToast('Mecánico eliminado correctamente')
      fetchMecanicos()
    } catch (err) {
      showToast('Error al eliminar mecánico', 'error')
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
            Mecánicos
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {mecanicos.length} registrados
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
        placeholder="Buscar por nombre o especialidad..."
      />

      {/* ── LISTA ──────────────────────────────────────── */}
      {loading ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Cargando...
        </div>
      ) : mecanicos.length === 0 ? (
        <div
          className="text-center py-12 text-sm"
          style={{ color: 'var(--text-tertiary)' }}
        >
          No se encontraron mecánicos
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {mecanicos.map(mecanico => (
            <div
              key={mecanico.id}
              className="rounded-xl p-4 flex flex-col gap-3"
              style={{
                background: 'var(--bg-primary)',
                border: '0.5px solid var(--border)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0"
                    style={{ background: '#E6F1FB', color: '#0C447C' }}
                  >
                    {mecanico.nombre.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {mecanico.nombre}
                    </p>
                    {mecanico.especialidad && (
                      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                        {mecanico.especialidad}
                      </p>
                    )}
                  </div>
                </div>
                <Badge
                  label={mecanico.activo ? 'Activo' : 'Inactivo'}
                  color={mecanico.activo ? 'green' : 'gray'}
                />
              </div>

              {/* Teléfono */}
              {mecanico.telefono && (
                <div
                  className="flex items-center gap-2 pt-2"
                  style={{ borderTop: '0.5px solid var(--border)' }}
                >
                  <Phone size={12} style={{ color: 'var(--text-tertiary)' }} />
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {mecanico.telefono}
                  </span>
                </div>
              )}

              {/* Acciones */}
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(mecanico)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => handleDeleteClick(mecanico.id)}>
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
        title={editing ? 'Editar mecánico' : 'Nuevo mecánico'}
      >
        <div className="flex flex-col gap-4">

          {/* Nombre */}
          <FormField label="Nombre *" error={errors.nombre}>
            <Input
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej: Roberto Salinas"
              error={errors.nombre}
            />
          </FormField>

          {/* Teléfono */}
          <FormField label="Teléfono">
            <Input
              value={form.telefono}
              onChange={e => setForm({ ...form, telefono: e.target.value })}
              placeholder="Ej: 3534111222"
              type="tel"
            />
          </FormField>

          {/* Especialidad */}
          <FormField label="Especialidad">
            <Input
              value={form.especialidad}
              onChange={e => setForm({ ...form, especialidad: e.target.value })}
              placeholder="Ej: Motor y transmisión"
            />
          </FormField>

          {/* Botones */}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" fullWidth onClick={handleClose}>
              Cancelar
            </Button>
            <Button fullWidth onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear mecánico'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── CONFIRM MODAL ──────────────────────────────── */}
      <ConfirmModal
        open={confirmOpen}
        title="Eliminar mecánico"
        message="¿Estás seguro? El mecánico quedará inactivo."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
      />

    </div>
  )
}