// ============================================================
// PÁGINA DE PRESUPUESTOS
// Modal en dos pasos: 1) datos básicos, 2) materiales
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, FileText, Calendar, ChevronRight, ChevronLeft } from 'lucide-react'
import api from '../api/axios.js'
import Modal from '../components/ui/Modal.jsx'
import FormField from '../components/ui/FormField.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import MaterialCarrito from '../components/ui/MaterialCarrito.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate, formatMoney } from '../lib/utils.js'
import SearchBar from '../components/ui/SearchBar.jsx'
// ── CONFIGURACIÓN ─────────────────────────────────────────
const estadoConfig = {
    1: { label: 'Borrador', color: 'gray' },
    2: { label: 'Enviado', color: 'blue' },
    3: { label: 'Aprobado', color: 'green' },
    4: { label: 'Rechazado', color: 'red' },
}

const emptyForm = {
    orden_trabajo_id: '',
    estado_id: 1,
    mano_de_obra: '',
    descuento: '0',
    notas: '',
    fecha_vencimiento: '',
}

export default function Presupuestos() {
    const { showToast } = useToast()

    const [presupuestos, setPresupuestos] = useState([])
    const [ordenes, setOrdenes] = useState([])
    const [loading, setLoading] = useState(true)

    // Modal de creación/edición
    const [modalOpen, setModalOpen] = useState(false)
    const [paso, setPaso] = useState(1) // 1 = datos básicos, 2 = materiales
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState(emptyForm)
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)
    const [presupuestoId, setPresupuestoId] = useState(null)
    const [totalMateriales, setTotalMateriales] = useState(0)
    const [search, setSearch] = useState('')
    // Modal de confirmación de eliminación
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [deletingId, setDeletingId] = useState(null)

    // Total calculado en tiempo real
    const totalCalculado =
        (Number(form.mano_de_obra) || 0) +
        totalMateriales -
        (Number(form.descuento) || 0)

    // ── CARGAR DATOS ─────────────────────────────────────
    const fetchPresupuestos = async () => {
        setLoading(true)
        try {
            const { data } = await api.get('/presupuestos')
            setPresupuestos(data.data || [])
        } catch (err) {
            console.error('Error cargando presupuestos:', err)
        } finally {
            setLoading(false)
        }
    }

    const fetchOrdenes = async () => {
        try {
            const { data } = await api.get('/ordenes')
            setOrdenes(data.data || [])
        } catch (err) {
            console.error('Error cargando órdenes:', err)
        }
    }

    useEffect(() => {
        fetchPresupuestos()
        fetchOrdenes()
    }, [])

    // ── ABRIR MODAL ───────────────────────────────────────
    const openCreate = () => {
        setEditing(null)
        setForm(emptyForm)
        setErrors({})
        setPaso(1)
        setPresupuestoId(null)
        setTotalMateriales(0)
        setModalOpen(true)
    }

    const openEdit = (p) => {
        setEditing(p)
        setForm({
            orden_trabajo_id: p.orden_trabajo_id || '',
            estado_id: p.estado_id || 1,
            mano_de_obra: p.mano_de_obra || '',
            descuento: p.descuento || '0',
            notas: p.notas || '',
            fecha_vencimiento: p.fecha_vencimiento || '',
        })
        setPresupuestoId(p.id)
        setTotalMateriales(Number(p.total_materiales) || 0)
        setErrors({})
        setPaso(1)
        setModalOpen(true)
    }

    const handleClose = () => {
        setModalOpen(false)
        setPresupuestoId(null)
        setPaso(1)
        setForm(emptyForm)
        setEditing(null)
        setTotalMateriales(0)
    }

    // ── VALIDACIÓN PASO 1 ─────────────────────────────────
    const validatePaso1 = () => {
        const errs = {}
        if (!form.orden_trabajo_id) errs.orden_trabajo_id = 'Seleccioná una orden'
        if (!form.mano_de_obra || Number(form.mano_de_obra) < 0) {
            errs.mano_de_obra = 'Ingresá un valor válido'
        }
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    // ── PASO 1 → PASO 2 ───────────────────────────────────
    // Al avanzar creamos el presupuesto en borrador si no existe
    const handleSiguiente = async () => {
        if (!validatePaso1()) return
        setSaving(true)
        try {
            if (!presupuestoId) {
                // Creamos el presupuesto en borrador
                const { data } = await api.post('/presupuestos', {
                    orden_trabajo_id: form.orden_trabajo_id,
                    mano_de_obra: Number(form.mano_de_obra) || 0,
                    total_materiales: 0,
                    descuento: Number(form.descuento) || 0,
                    notas: form.notas || null,
                    fecha_vencimiento: form.fecha_vencimiento || null,
                })
                setPresupuestoId(data.data.id)
            } else {
                // Si ya existe actualizamos los datos básicos
                await api.put(`/presupuestos/${presupuestoId}`, {
                    mano_de_obra: Number(form.mano_de_obra) || 0,
                    descuento: Number(form.descuento) || 0,
                    notas: form.notas || null,
                    fecha_vencimiento: form.fecha_vencimiento || null,
                })
            }
            setPaso(2)
        } catch (err) {
            console.error('Error creando presupuesto:', err)
            showToast(err.response?.data?.error || 'Error al crear presupuesto', 'error')
        } finally {
            setSaving(false)
        }
    }

    // ── GUARDAR FINAL (PASO 2) ────────────────────────────
    const handleGuardar = async () => {
        setSaving(true)
        try {
            await api.put(`/presupuestos/${presupuestoId}`, {
                estado_id: Number(form.estado_id),  // ← agregamos esto
                mano_de_obra: Number(form.mano_de_obra) || 0,
                total_materiales: totalMateriales,
                descuento: Number(form.descuento) || 0,
                notas: form.notas || null,
                fecha_vencimiento: form.fecha_vencimiento || null,
            })
            showToast(
                editing ? 'Presupuesto actualizado correctamente' : 'Presupuesto creado correctamente'
            )
            handleClose()
            fetchPresupuestos()
        } catch (err) {
            console.error('Error guardando presupuesto:', err)
            showToast('Error al guardar presupuesto', 'error')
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
            await api.delete(`/presupuestos/${deletingId}`)
            showToast('Presupuesto eliminado correctamente')
            fetchPresupuestos()
        } catch (err) {
            console.error('Error eliminando presupuesto:', err)
            showToast('Error al eliminar presupuesto', 'error')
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

    const presupuestosFiltrados = presupuestos.filter(p => {
        if (!search.trim()) return true
        const q = search.toLowerCase()
        const nombre = `${p.ordenes_trabajo?.clientes?.nombre || ''} ${p.ordenes_trabajo?.clientes?.apellido || ''}`.toLowerCase()
        const patente = (p.ordenes_trabajo?.vehiculos?.patente || '').toLowerCase()
        return nombre.includes(q) || patente.includes(q)
    })

    return (
        <div className="p-4 flex flex-col gap-4">

            {/* ── HEADER ─────────────────────────────────────── */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
                        Presupuestos
                    </h1>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {presupuestos.length} en total
                    </p>
                </div>
                <Button onClick={openCreate}>
                    <Plus size={16} />
                    Nuevo
                </Button>
            </div>
            <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Buscar por cliente o patente..."
            />

            {/* ── LISTA ──────────────────────────────────────── */}
            {/* ── LISTA ──────────────────────────────────────── */}
            {loading ? (
                <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                    Cargando...
                </div>
            ) : presupuestosFiltrados.length === 0 ? (
                <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                    No hay presupuestos registrados
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {presupuestosFiltrados.map(p => (
                        <div
                            key={p.id}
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
                                        <FileText size={18} color="#185FA5" strokeWidth={1.5} />
                                    </div>
                                    <div>
                                        <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
                                            {formatMoney(p.total)}
                                        </p>
                                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                                            {p.ordenes_trabajo?.clientes?.nombre}{' '}
                                            {p.ordenes_trabajo?.clientes?.apellido || ''}
                                        </p>
                                    </div>
                                </div>
                                <Badge
                                    label={estadoConfig[p.estado_id]?.label || 'Borrador'}
                                    color={estadoConfig[p.estado_id]?.color || 'gray'}
                                />
                            </div>

                            {/* Vehículo */}
                            {p.ordenes_trabajo?.vehiculos && (
                                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                    {p.ordenes_trabajo.vehiculos.marca} {p.ordenes_trabajo.vehiculos.modelo}
                                    {' — '}{p.ordenes_trabajo.vehiculos.patente}
                                </p>
                            )}

                            {/* Desglose */}
                            <div
                                className="flex flex-col gap-1.5 pt-2"
                                style={{ borderTop: '0.5px solid var(--border)' }}
                            >
                                <div className="flex justify-between">
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                        Mano de obra
                                    </span>
                                    <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                        {formatMoney(p.mano_de_obra)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                        Materiales
                                    </span>
                                    <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                        {formatMoney(p.total_materiales)}
                                    </span>
                                </div>
                                {Number(p.descuento) > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                            Descuento
                                        </span>
                                        <span className="text-xs font-medium" style={{ color: '#A32D2D' }}>
                                            - {formatMoney(p.descuento)}
                                        </span>
                                    </div>
                                )}
                                <div
                                    className="flex justify-between pt-1 mt-1"
                                    style={{ borderTop: '0.5px solid var(--border)' }}
                                >
                                    <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                        Total
                                    </span>
                                    <span className="text-sm font-medium" style={{ color: '#185FA5' }}>
                                        {formatMoney(p.total)}
                                    </span>
                                </div>
                            </div>

                            {/* Fechas */}
                            <div className="flex items-center gap-2">
                                <Calendar size={12} style={{ color: 'var(--text-tertiary)' }} />
                                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                    Emitido: {formatDate(p.fecha_emision)}
                                    {p.fecha_vencimiento && ` · Vence: ${formatDate(p.fecha_vencimiento)}`}
                                </span>
                            </div>

                            {/* Notas */}
                            {p.notas && (
                                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                    {p.notas}
                                </p>
                            )}

                            {/* Acciones */}
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={() => openEdit(p)}>
                                    Editar
                                </Button>
                                <Button variant="danger" onClick={() => handleDeleteClick(p.id)}>
                                    Eliminar
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ── MODAL ──────────────────────────────────────── */}
            <Modal
                open={modalOpen}
                onClose={handleClose}
                title={
                    editing
                        ? `Editar presupuesto — Paso ${paso} de 2`
                        : `Nuevo presupuesto — Paso ${paso} de 2`
                }
            >
                {/* Indicador de pasos */}
                <div className="flex items-center gap-2">
                    <div
                        className="flex-1 h-1 rounded-full"
                        style={{ background: paso >= 1 ? '#185FA5' : 'var(--border)' }}
                    />
                    <div
                        className="flex-1 h-1 rounded-full"
                        style={{ background: paso >= 2 ? '#185FA5' : 'var(--border)' }}
                    />
                </div>

                {/* ── PASO 1: DATOS BÁSICOS ── */}
                {paso === 1 && (
                    <div className="flex flex-col gap-4">

                        {/* Orden */}
                        <FormField label="Orden de trabajo *" error={errors.orden_trabajo_id}>
                            <select
                                value={form.orden_trabajo_id}
                                onChange={e => setForm({ ...form, orden_trabajo_id: e.target.value })}
                                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                                style={selectStyle(errors.orden_trabajo_id)}
                                disabled={!!editing}
                            >
                                <option value="">Seleccioná una orden</option>
                                {ordenes.map(o => (
                                    <option key={o.id} value={o.id}>
                                        {o.vehiculos?.marca} {o.vehiculos?.modelo} — {o.clientes?.nombre}
                                    </option>
                                ))}
                            </select>
                        </FormField>

                        {/* Estado — solo al editar */}
                        {editing && (
                            <FormField label="Estado del presupuesto">
                                <select
                                    value={form.estado_id}
                                    onChange={e => setForm({ ...form, estado_id: e.target.value })}
                                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                                    style={{
                                        background: 'var(--bg-secondary)',
                                        border: '0.5px solid var(--border)',
                                        color: 'var(--text-primary)',
                                    }}
                                >
                                    {Object.entries(estadoConfig).map(([id, { label }]) => (
                                        <option key={id} value={id}>{label}</option>
                                    ))}
                                </select>
                            </FormField>
                        )}

                        {/* Mano de obra */}
                        <FormField label="Mano de obra *" error={errors.mano_de_obra}>
                            <Input
                                type="number"
                                value={form.mano_de_obra}
                                onChange={e => setForm({ ...form, mano_de_obra: e.target.value })}
                                placeholder="0"
                                error={errors.mano_de_obra}
                            />
                        </FormField>

                        {/* Descuento */}
                        <FormField label="Descuento">
                            <Input
                                type="number"
                                value={form.descuento}
                                onChange={e => setForm({ ...form, descuento: e.target.value })}
                                placeholder="0"
                            />
                        </FormField>

                        {/* Fecha de vencimiento */}
                        <FormField label="Fecha de vencimiento">
                            <Input
                                type="date"
                                value={form.fecha_vencimiento}
                                onChange={e => setForm({ ...form, fecha_vencimiento: e.target.value })}
                            />
                        </FormField>

                        {/* Notas */}
                        <FormField label="Notas">
                            <textarea
                                value={form.notas}
                                onChange={e => setForm({ ...form, notas: e.target.value })}
                                placeholder="Notas adicionales..."
                                rows={2}
                                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                                style={{
                                    background: 'var(--bg-secondary)',
                                    border: '0.5px solid var(--border)',
                                    color: 'var(--text-primary)',
                                }}
                            />
                        </FormField>

                        {/* Botones paso 1 */}
                        <div className="flex gap-3 pt-2">
                            <Button variant="secondary" fullWidth onClick={handleClose}>
                                Cancelar
                            </Button>
                            <Button fullWidth onClick={handleSiguiente} disabled={saving}>
                                {saving ? 'Creando...' : 'Siguiente'}
                                <ChevronRight size={16} />
                            </Button>
                        </div>
                    </div>
                )}

                {/* ── PASO 2: MATERIALES ── */}
                {paso === 2 && (
                    <div className="flex flex-col gap-4">

                        {/* Resumen de totales */}
                        <div
                            className="rounded-xl p-3 flex flex-col gap-1.5"
                            style={{ background: 'var(--bg-secondary)', border: '0.5px solid var(--border)' }}
                        >
                            <div className="flex justify-between">
                                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                    Mano de obra
                                </span>
                                <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                    {formatMoney(Number(form.mano_de_obra) || 0)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                    Materiales
                                </span>
                                <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                    {formatMoney(totalMateriales)}
                                </span>
                            </div>
                            {Number(form.descuento) > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                        Descuento
                                    </span>
                                    <span className="text-xs font-medium" style={{ color: '#A32D2D' }}>
                                        - {formatMoney(Number(form.descuento))}
                                    </span>
                                </div>
                            )}
                            <div
                                className="flex justify-between pt-1 mt-0.5"
                                style={{ borderTop: '0.5px solid var(--border)' }}
                            >
                                <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                    Total
                                </span>
                                <span className="text-sm font-medium" style={{ color: '#185FA5' }}>
                                    {formatMoney(totalCalculado)}
                                </span>
                            </div>
                        </div>

                        {/* Carrito de materiales */}
                        <MaterialCarrito
                            presupuestoId={presupuestoId}
                            onTotalChange={setTotalMateriales}
                        />

                        {/* Botones paso 2 */}
                        <div className="flex gap-3 pt-2">
                            <Button
                                variant="secondary"
                                onClick={() => setPaso(1)}
                            >
                                <ChevronLeft size={16} />
                                Atrás
                            </Button>
                            <Button fullWidth onClick={handleGuardar} disabled={saving}>
                                {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear presupuesto'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* ── MODAL DE CONFIRMACIÓN ── */}
            <ConfirmModal
                open={confirmOpen}
                title="Eliminar presupuesto"
                message="¿Estás seguro? Esta acción no se puede deshacer y restaurará el stock si estaba aprobado."
                onConfirm={handleDeleteConfirm}
                onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
            />

        </div>
    )
}