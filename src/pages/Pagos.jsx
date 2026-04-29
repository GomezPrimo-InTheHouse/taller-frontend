// // ============================================================
// // PÁGINA DE PAGOS
// // ABM completo + historial de pagos por orden
// // ============================================================

// import { useEffect, useState } from 'react'
// import { Plus, DollarSign, Calendar, CreditCard, ChevronDown, ChevronUp } from 'lucide-react'
// import api          from '../api/axios.js'
// import Modal        from '../components/ui/Modal.jsx'
// import FormField    from '../components/ui/FormField.jsx'
// import Input        from '../components/ui/Input.jsx'
// import Button       from '../components/ui/Button.jsx'
// import Badge        from '../components/ui/Badge.jsx'
// import ConfirmModal from '../components/ui/ConfirmModal.jsx'
// import { useToast } from '../context/ToastContext.jsx'
// import { formatDate, formatMoney } from '../lib/utils.js'

// const emptyForm = {
//   orden_trabajo_id: '',
//   metodo_pago_id:   '',
//   monto:            '',
//   fecha_pago:       new Date().toISOString().split('T')[0],
//   comprobante:      '',
//   observaciones:    '',
// }

// const metodosPago = [
//   { id: 1, nombre: 'Efectivo'           },
//   { id: 2, nombre: 'Transferencia'      },
//   { id: 3, nombre: 'Tarjeta de débito'  },
//   { id: 4, nombre: 'Tarjeta de crédito' },
//   { id: 5, nombre: 'Mercado Pago'       },
// ]

// const metodoBadgeColor = {
//   1: 'green',
//   2: 'blue',
//   3: 'purple',
//   4: 'purple',
//   5: 'amber',
// }

// export default function Pagos() {
//   const { showToast } = useToast()

//   const [pagos,         setPagos]         = useState([])
//   const [ordenes,       setOrdenes]       = useState([])
//   const [loading,       setLoading]       = useState(true)
//   const [modalOpen,     setModalOpen]     = useState(false)
//   const [editing,       setEditing]       = useState(null)
//   const [form,          setForm]          = useState(emptyForm)
//   const [errors,        setErrors]        = useState({})
//   const [saving,        setSaving]        = useState(false)
//   const [confirmOpen,   setConfirmOpen]   = useState(false)
//   const [deletingId,    setDeletingId]    = useState(null)

//   // Historial por orden
//   const [historialOpen,   setHistorialOpen]   = useState(false)
//   const [historialOrdenId, setHistorialOrdenId] = useState(null)
//   const [historial,        setHistorial]        = useState(null)
//   const [loadingHistorial, setLoadingHistorial] = useState(false)

//   // Total cobrado acumulado
//   const totalCobrado = pagos.reduce((acc, p) => acc + Number(p.monto || 0), 0)

//   // ── CARGAR DATOS ─────────────────────────────────────
//   const fetchPagos = async () => {
//     setLoading(true)
//     try {
//       const { data } = await api.get('/pagos')
//       setPagos(data.data || [])
//     } catch (err) {
//       console.error('Error cargando pagos:', err)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const fetchOrdenes = async () => {
//     try {
//       const { data } = await api.get('/ordenes')
//       setOrdenes(data.data || [])
//     } catch (err) {
//       console.error('Error cargando órdenes:', err)
//     }
//   }

//   useEffect(() => {
//     fetchPagos()
//     fetchOrdenes()
//   }, [])

//   // ── HISTORIAL ─────────────────────────────────────────
//   const handleVerHistorial = async (orden_trabajo_id) => {
//     setHistorialOrdenId(orden_trabajo_id)
//     setHistorialOpen(true)
//     setLoadingHistorial(true)
//     try {
//       const { data } = await api.get(`/pagos/orden/${orden_trabajo_id}`)
//       setHistorial(data.data)
//     } catch (err) {
//       console.error('Error cargando historial:', err)
//       showToast('Error al cargar historial', 'error')
//     } finally {
//       setLoadingHistorial(false)
//     }
//   }

//   const handleCloseHistorial = () => {
//     setHistorialOpen(false)
//     setHistorialOrdenId(null)
//     setHistorial(null)
//   }

//   // ── MODAL CREAR/EDITAR ────────────────────────────────
//   const openCreate = () => {
//     setEditing(null)
//     setForm(emptyForm)
//     setErrors({})
//     setModalOpen(true)
//   }

//   const openEdit = (pago) => {
//     setEditing(pago)
//     setForm({
//       orden_trabajo_id: pago.orden_trabajo_id || '',
//       metodo_pago_id:   pago.metodo_pago_id   || '',
//       monto:            pago.monto             || '',
//       fecha_pago:       pago.fecha_pago        || '',
//       comprobante:      pago.comprobante       || '',
//       observaciones:    pago.observaciones     || '',
//     })
//     setErrors({})
//     setModalOpen(true)
//   }

//   const handleClose = () => {
//     setModalOpen(false)
//     setEditing(null)
//     setForm(emptyForm)
//     setErrors({})
//   }

//   // ── VALIDACIÓN ────────────────────────────────────────
//   const validate = () => {
//     const errs = {}
//     if (!form.orden_trabajo_id) errs.orden_trabajo_id = 'Seleccioná una orden'
//     if (!form.metodo_pago_id)   errs.metodo_pago_id   = 'Seleccioná un método de pago'
//     if (!form.monto || Number(form.monto) <= 0) errs.monto = 'Ingresá un monto válido'
//     setErrors(errs)
//     return Object.keys(errs).length === 0
//   }

//   // ── GUARDAR ───────────────────────────────────────────
//   const handleSave = async () => {
//     if (!validate()) return
//     setSaving(true)
//     try {
//       const payload = {
//         ...form,
//         monto:          Number(form.monto),
//         metodo_pago_id: Number(form.metodo_pago_id),
//       }
//       if (editing) {
//         await api.put(`/pagos/${editing.id}`, payload)
//         showToast('Pago actualizado correctamente')
//       } else {
//         await api.post('/pagos', payload)
//         showToast('Pago registrado correctamente')
//       }
//       handleClose()
//       fetchPagos()
//     } catch (err) {
//       showToast(err.response?.data?.error || 'Error al guardar pago', 'error')
//     } finally {
//       setSaving(false)
//     }
//   }

//   // ── ELIMINAR ──────────────────────────────────────────
//   const handleDeleteClick = (id) => {
//     setDeletingId(id)
//     setConfirmOpen(true)
//   }

//   const handleDeleteConfirm = async () => {
//     try {
//       await api.delete(`/pagos/${deletingId}`)
//       showToast('Pago eliminado correctamente')
//       fetchPagos()
//     } catch (err) {
//       showToast('Error al eliminar pago', 'error')
//     } finally {
//       setConfirmOpen(false)
//       setDeletingId(null)
//     }
//   }

//   const selectStyle = (hasError) => ({
//     background: 'var(--bg-secondary)',
//     border: `0.5px solid ${hasError ? '#E24B4A' : 'var(--border)'}`,
//     color: 'var(--text-primary)',
//   })

//   return (
//     <div className="p-4 flex flex-col gap-4">

//       {/* ── HEADER ─────────────────────────────────────── */}
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
//             Pagos
//           </h1>
//           <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//             {pagos.length} registros
//           </p>
//         </div>
//         <Button onClick={openCreate}>
//           <Plus size={16} />
//           Nuevo
//         </Button>
//       </div>

//       {/* ── KPI TOTAL COBRADO ───────────────────────────── */}
//       <div
//         className="rounded-xl p-4 flex items-center gap-4"
//         style={{ background: '#EAF3DE', border: '0.5px solid #C0DD97' }}
//       >
//         <div
//           className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
//           style={{ background: '#C0DD97' }}
//         >
//           <DollarSign size={18} color="#27500A" strokeWidth={1.5} />
//         </div>
//         <div>
//           <p className="text-xs font-medium" style={{ color: '#3B6D11' }}>
//             Total cobrado
//           </p>
//           <p className="text-xl font-medium" style={{ color: '#27500A' }}>
//             {formatMoney(totalCobrado)}
//           </p>
//         </div>
//       </div>

//       {/* ── LISTA ──────────────────────────────────────── */}
//       {loading ? (
//         <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
//           Cargando...
//         </div>
//       ) : pagos.length === 0 ? (
//         <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
//           No hay pagos registrados
//         </div>
//       ) : (
//         <div className="flex flex-col gap-3">
//           {pagos.map(pago => (
//             <div
//               key={pago.id}
//               className="rounded-xl p-4 flex flex-col gap-3"
//               style={{
//                 background: 'var(--bg-primary)',
//                 border: '0.5px solid var(--border)',
//               }}
//             >
//               {/* Header */}
//               <div className="flex items-start justify-between gap-2">
//                 <div className="flex items-center gap-3">
//                   <div
//                     className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
//                     style={{ background: '#EAF3DE' }}
//                   >
//                     <DollarSign size={18} color="#3B6D11" strokeWidth={1.5} />
//                   </div>
//                   <div>
//                     <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
//                       {formatMoney(pago.monto)}
//                     </p>
//                     <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
//                       {pago.ordenes_trabajo?.clientes?.nombre}{' '}
//                       {pago.ordenes_trabajo?.clientes?.apellido}
//                     </p>
//                   </div>
//                 </div>
//                 <Badge
//                   label={pago.metodos_pago?.nombre || 'Efectivo'}
//                   color={metodoBadgeColor[pago.metodo_pago_id] || 'green'}
//                 />
//               </div>

//               {/* Vehículo */}
//               {pago.ordenes_trabajo?.vehiculos && (
//                 <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                   {pago.ordenes_trabajo.vehiculos.marca}{' '}
//                   {pago.ordenes_trabajo.vehiculos.modelo}{' '}
//                   — {pago.ordenes_trabajo.vehiculos.patente}
//                 </p>
//               )}

//               {/* Datos secundarios */}
//               <div
//                 className="flex flex-col gap-1.5 pt-2"
//                 style={{ borderTop: '0.5px solid var(--border)' }}
//               >
//                 <div className="flex items-center gap-2">
//                   <Calendar size={12} style={{ color: 'var(--text-tertiary)' }} />
//                   <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                     {formatDate(pago.fecha_pago)}
//                   </span>
//                 </div>
//                 {pago.comprobante && (
//                   <div className="flex items-center gap-2">
//                     <CreditCard size={12} style={{ color: 'var(--text-tertiary)' }} />
//                     <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                       Comprobante: {pago.comprobante}
//                     </span>
//                   </div>
//                 )}
//                 {pago.observaciones && (
//                   <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                     {pago.observaciones}
//                   </p>
//                 )}
//               </div>

//               {/* Acciones */}
//               <div className="flex gap-2">
//                 <Button
//                   variant="secondary"
//                   onClick={() => handleVerHistorial(pago.orden_trabajo_id)}
//                 >
//                   Ver historial
//                 </Button>
//                 <Button variant="secondary" onClick={() => openEdit(pago)}>
//                   Editar
//                 </Button>
//                 <Button variant="danger" onClick={() => handleDeleteClick(pago.id)}>
//                   Eliminar
//                 </Button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* ── MODAL CREAR / EDITAR ────────────────────────── */}
//       <Modal
//         open={modalOpen}
//         onClose={handleClose}
//         title={editing ? 'Editar pago' : 'Registrar pago'}
//       >
//         <div className="flex flex-col gap-4">

//           <FormField label="Orden de trabajo *" error={errors.orden_trabajo_id}>
//             <select
//               value={form.orden_trabajo_id}
//               onChange={e => setForm({ ...form, orden_trabajo_id: e.target.value })}
//               className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
//               style={selectStyle(errors.orden_trabajo_id)}
//             >
//               <option value="">Seleccioná una orden</option>
//               {ordenes.map(o => (
//                 <option key={o.id} value={o.id}>
//                   {o.vehiculos?.marca} {o.vehiculos?.modelo} — {o.clientes?.nombre}{' '}
//                   {o.clientes?.apellido}
//                 </option>
//               ))}
//             </select>
//           </FormField>

//           <FormField label="Método de pago *" error={errors.metodo_pago_id}>
//             <select
//               value={form.metodo_pago_id}
//               onChange={e => setForm({ ...form, metodo_pago_id: e.target.value })}
//               className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
//               style={selectStyle(errors.metodo_pago_id)}
//             >
//               <option value="">Seleccioná un método</option>
//               {metodosPago.map(m => (
//                 <option key={m.id} value={m.id}>{m.nombre}</option>
//               ))}
//             </select>
//           </FormField>

//           <div className="grid grid-cols-2 gap-3">
//             <FormField label="Monto *" error={errors.monto}>
//               <Input
//                 type="number"
//                 value={form.monto}
//                 onChange={e => setForm({ ...form, monto: e.target.value })}
//                 placeholder="Ej: 15000"
//                 error={errors.monto}
//               />
//             </FormField>
//             <FormField label="Fecha de pago">
//               <Input
//                 type="date"
//                 value={form.fecha_pago}
//                 onChange={e => setForm({ ...form, fecha_pago: e.target.value })}
//               />
//             </FormField>
//           </div>

//           <FormField label="Comprobante">
//             <Input
//               value={form.comprobante}
//               onChange={e => setForm({ ...form, comprobante: e.target.value })}
//               placeholder="Número de comprobante (opcional)"
//             />
//           </FormField>

//           <FormField label="Observaciones">
//             <textarea
//               value={form.observaciones}
//               onChange={e => setForm({ ...form, observaciones: e.target.value })}
//               placeholder="Observaciones adicionales..."
//               rows={2}
//               className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
//               style={{
//                 background: 'var(--bg-secondary)',
//                 border: '0.5px solid var(--border)',
//                 color: 'var(--text-primary)',
//               }}
//             />
//           </FormField>

//           <div className="flex gap-3 pt-2">
//             <Button variant="secondary" fullWidth onClick={handleClose}>
//               Cancelar
//             </Button>
//             <Button fullWidth onClick={handleSave} disabled={saving}>
//               {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Registrar pago'}
//             </Button>
//           </div>
//         </div>
//       </Modal>

//       {/* ── MODAL HISTORIAL ────────────────────────────── */}
//       <Modal
//         open={historialOpen}
//         onClose={handleCloseHistorial}
//         title="Historial de pagos"
//       >
//         {loadingHistorial ? (
//           <div className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>
//             Cargando historial...
//           </div>
//         ) : historial ? (
//           <div className="flex flex-col gap-4">

//             {/* Resumen del presupuesto */}
//             {historial.presupuesto && (
//               <div
//                 className="rounded-xl p-4 flex flex-col gap-2"
//                 style={{
//                   background: 'var(--bg-secondary)',
//                   border: '0.5px solid var(--border)',
//                 }}
//               >
//                 <div className="flex items-center justify-between">
//                   <p
//                     className="text-xs font-medium uppercase tracking-wider"
//                     style={{ color: 'var(--text-tertiary)' }}
//                   >
//                     Presupuesto
//                   </p>
//                   <Badge
//                     label={historial.presupuesto.estados_presupuesto?.nombre || 'Borrador'}
//                     color={
//                       historial.presupuesto.estado_id === 3 ? 'green'
//                       : historial.presupuesto.estado_id === 4 ? 'red'
//                       : historial.presupuesto.estado_id === 2 ? 'blue'
//                       : 'gray'
//                     }
//                   />
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                     Mano de obra
//                   </span>
//                   <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
//                     {formatMoney(historial.presupuesto.mano_de_obra)}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                     Materiales
//                   </span>
//                   <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
//                     {formatMoney(historial.presupuesto.total_materiales)}
//                   </span>
//                 </div>
//                 {Number(historial.presupuesto.descuento) > 0 && (
//                   <div className="flex justify-between">
//                     <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
//                       Descuento
//                     </span>
//                     <span className="text-xs font-medium" style={{ color: '#A32D2D' }}>
//                       - {formatMoney(historial.presupuesto.descuento)}
//                     </span>
//                   </div>
//                 )}
//                 <div
//                   className="flex justify-between pt-1"
//                   style={{ borderTop: '0.5px solid var(--border)' }}
//                 >
//                   <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
//                     Total presupuestado
//                   </span>
//                   <span className="text-sm font-medium" style={{ color: '#185FA5' }}>
//                     {formatMoney(historial.presupuesto.total)}
//                   </span>
//                 </div>
//               </div>
//             )}

//             {/* Resumen de pagos */}
//             <div
//               className="rounded-xl p-4 flex flex-col gap-2"
//               style={{ background: '#EAF3DE', border: '0.5px solid #C0DD97' }}
//             >
//               <div className="flex justify-between">
//                 <span className="text-xs font-medium" style={{ color: '#3B6D11' }}>
//                   Total cobrado
//                 </span>
//                 <span className="text-sm font-medium" style={{ color: '#27500A' }}>
//                   {formatMoney(historial.resumen.totalCobrado)}
//                 </span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-xs font-medium" style={{ color: '#3B6D11' }}>
//                   Saldo pendiente
//                 </span>
//                 <span
//                   className="text-sm font-medium"
//                   style={{
//                     color: historial.resumen.saldoPendiente > 0 ? '#A32D2D' : '#27500A'
//                   }}
//                 >
//                   {formatMoney(historial.resumen.saldoPendiente)}
//                 </span>
//               </div>
//             </div>

//             {/* Lista de pagos */}
//             <div>
//               <p
//                 className="text-xs font-medium uppercase tracking-wider mb-2"
//                 style={{ color: 'var(--text-tertiary)' }}
//               >
//                 Pagos registrados
//               </p>
//               {historial.pagos.length === 0 ? (
//                 <div
//                   className="text-center py-4 rounded-xl text-xs"
//                   style={{
//                     background: 'var(--bg-tertiary)',
//                     color: 'var(--text-tertiary)',
//                   }}
//                 >
//                   No hay pagos registrados para esta orden
//                 </div>
//               ) : (
//                 <div className="flex flex-col gap-2">
//                   {historial.pagos.map(pago => (
//                     <div
//                       key={pago.id}
//                       className="rounded-xl p-3 flex items-center justify-between gap-3"
//                       style={{
//                         background: 'var(--bg-secondary)',
//                         border: '0.5px solid var(--border)',
//                       }}
//                     >
//                       <div className="flex flex-col gap-0.5">
//                         <span
//                           className="text-sm font-medium"
//                           style={{ color: 'var(--text-primary)' }}
//                         >
//                           {formatMoney(pago.monto)}
//                         </span>
//                         <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
//                           {formatDate(pago.fecha_pago)}
//                           {pago.comprobante ? ` · #${pago.comprobante}` : ''}
//                         </span>
//                       </div>
//                       <Badge
//                         label={pago.metodos_pago?.nombre || 'Efectivo'}
//                         color={metodoBadgeColor[pago.metodo_pago_id] || 'green'}
//                       />
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <Button variant="secondary" fullWidth onClick={handleCloseHistorial}>
//               Cerrar
//             </Button>
//           </div>
//         ) : (
//           <div className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>
//             No se pudo cargar el historial
//           </div>
//         )}
//       </Modal>

//       {/* ── CONFIRM MODAL ──────────────────────────────── */}
//       <ConfirmModal
//         open={confirmOpen}
//         title="Eliminar pago"
//         message="¿Estás seguro? Esta acción no se puede deshacer."
//         onConfirm={handleDeleteConfirm}
//         onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
//       />

//     </div>
//   )
// }

// ============================================================
// PÁGINA DE PAGOS
// ABM completo + historial de pagos por orden
// ============================================================

import { useEffect, useState } from 'react'
import { Plus, DollarSign, Calendar, CreditCard, ChevronDown, ChevronUp } from 'lucide-react'
import api          from '../api/axios.js'
import Modal        from '../components/ui/Modal.jsx'
import FormField    from '../components/ui/FormField.jsx'
import Input        from '../components/ui/Input.jsx'
import Button       from '../components/ui/Button.jsx'
import Badge        from '../components/ui/Badge.jsx'
import ConfirmModal from '../components/ui/ConfirmModal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate, formatMoney } from '../lib/utils.js'

const emptyForm = {
  orden_trabajo_id: '',
  metodo_pago_id:   '',
  monto:            '',
  fecha_pago:       new Date().toISOString().split('T')[0],
  comprobante:      '',
  observaciones:    '',
}

const metodosPago = [
  { id: 1, nombre: 'Efectivo'           },
  { id: 2, nombre: 'Transferencia'      },
  { id: 3, nombre: 'Tarjeta de débito'  },
  { id: 4, nombre: 'Tarjeta de crédito' },
  { id: 5, nombre: 'Mercado Pago'       },
]

const metodoBadgeColor = {
  1: 'green',
  2: 'blue',
  3: 'purple',
  4: 'purple',
  5: 'amber',
}

export default function Pagos() {
  const { showToast } = useToast()

  const [pagos,         setPagos]         = useState([])
  const [ordenes,       setOrdenes]       = useState([])
  const [loading,       setLoading]       = useState(true)
  const [modalOpen,     setModalOpen]     = useState(false)
  const [editing,       setEditing]       = useState(null)
  const [form,          setForm]          = useState(emptyForm)
  const [errors,        setErrors]        = useState({})
  const [saving,        setSaving]        = useState(false)
  const [confirmOpen,   setConfirmOpen]   = useState(false)
  const [deletingId,    setDeletingId]    = useState(null)

  // Saldo de la orden seleccionada en el modal
  const [ordenInfo,        setOrdenInfo]        = useState(null)
  const [loadingOrdenInfo, setLoadingOrdenInfo] = useState(false)

  // Historial por orden
  const [historialOpen,   setHistorialOpen]   = useState(false)
  const [historialOrdenId, setHistorialOrdenId] = useState(null)
  const [historial,        setHistorial]        = useState(null)
  const [loadingHistorial, setLoadingHistorial] = useState(false)

  // Total cobrado acumulado
  const totalCobrado = pagos.reduce((acc, p) => acc + Number(p.monto || 0), 0)

  // ── CARGAR DATOS ─────────────────────────────────────
  const fetchPagos = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/pagos')
      setPagos(data.data || [])
    } catch (err) {
      console.error('Error cargando pagos:', err)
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
    fetchPagos()
    fetchOrdenes()
  }, [])

  // ── SALDO DE ORDEN SELECCIONADA ───────────────────────
  const fetchOrdenInfo = async (ordenId, esEdicion = false) => {
    setOrdenInfo(null)
    if (!ordenId) return
    setLoadingOrdenInfo(true)
    try {
      const { data } = await api.get(`/pagos/orden/${ordenId}`)
      const info = data.data
      setOrdenInfo(info)
      if (!esEdicion) {
        const saldo = info.resumen?.saldoPendiente || 0
        if (saldo > 0) {
          setForm(prev => ({ ...prev, monto: String(saldo) }))
        }
      }
    } catch (err) {
      console.error('Error cargando info de orden:', err)
    } finally {
      setLoadingOrdenInfo(false)
    }
  }

  const handleOrdenChange = (ordenId) => {
    setForm(prev => ({ ...prev, orden_trabajo_id: ordenId, monto: '' }))
    setErrors(prev => ({ ...prev, orden_trabajo_id: undefined, monto: undefined }))
    fetchOrdenInfo(ordenId, false)
  }

  // ── HISTORIAL ─────────────────────────────────────────
  const handleVerHistorial = async (orden_trabajo_id) => {
    setHistorialOrdenId(orden_trabajo_id)
    setHistorialOpen(true)
    setLoadingHistorial(true)
    try {
      const { data } = await api.get(`/pagos/orden/${orden_trabajo_id}`)
      setHistorial(data.data)
    } catch (err) {
      console.error('Error cargando historial:', err)
      showToast('Error al cargar historial', 'error')
    } finally {
      setLoadingHistorial(false)
    }
  }

  const handleCloseHistorial = () => {
    setHistorialOpen(false)
    setHistorialOrdenId(null)
    setHistorial(null)
  }

  // ── MODAL CREAR/EDITAR ────────────────────────────────
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (pago) => {
    setEditing(pago)
    setForm({
      orden_trabajo_id: pago.orden_trabajo_id || '',
      metodo_pago_id:   pago.metodo_pago_id   || '',
      monto:            pago.monto             || '',
      fecha_pago:       pago.fecha_pago        || '',
      comprobante:      pago.comprobante       || '',
      observaciones:    pago.observaciones     || '',
    })
    setErrors({})
    setModalOpen(true)
    if (pago.orden_trabajo_id) fetchOrdenInfo(pago.orden_trabajo_id, true)
  }

  const handleClose = () => {
    setModalOpen(false)
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setOrdenInfo(null)
  }

  // ── VALIDACIÓN ────────────────────────────────────────
  const validate = () => {
    const errs = {}
    if (!form.orden_trabajo_id) errs.orden_trabajo_id = 'Seleccioná una orden'
    if (!form.metodo_pago_id)   errs.metodo_pago_id   = 'Seleccioná un método de pago'
    if (!form.monto || Number(form.monto) <= 0) {
      errs.monto = 'Ingresá un monto válido'
    } else if (ordenInfo) {
      const saldoBase = ordenInfo.resumen?.saldoPendiente || 0
      const maxMonto = editing ? saldoBase + Number(editing.monto || 0) : saldoBase
      if (Number(form.monto) > maxMonto) {
        errs.monto = `El monto supera el saldo pendiente (${formatMoney(maxMonto)})`
      }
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
        monto:          Number(form.monto),
        metodo_pago_id: Number(form.metodo_pago_id),
      }
      if (editing) {
        await api.put(`/pagos/${editing.id}`, payload)
        showToast('Pago actualizado correctamente')
      } else {
        await api.post('/pagos', payload)
        showToast('Pago registrado correctamente')
      }
      handleClose()
      fetchPagos()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al guardar pago', 'error')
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
      await api.delete(`/pagos/${deletingId}`)
      showToast('Pago eliminado correctamente')
      fetchPagos()
    } catch (err) {
      showToast('Error al eliminar pago', 'error')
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
          <h1 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
            Pagos
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {pagos.length} registros
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} />
          Nuevo
        </Button>
      </div>

      {/* ── KPI TOTAL COBRADO ───────────────────────────── */}
      <div
        className="rounded-xl p-4 flex items-center gap-4"
        style={{ background: '#EAF3DE', border: '0.5px solid #C0DD97' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: '#C0DD97' }}
        >
          <DollarSign size={18} color="#27500A" strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-xs font-medium" style={{ color: '#3B6D11' }}>
            Total cobrado
          </p>
          <p className="text-xl font-medium" style={{ color: '#27500A' }}>
            {formatMoney(totalCobrado)}
          </p>
        </div>
      </div>

      {/* ── LISTA ──────────────────────────────────────── */}
      {loading ? (
        <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
          Cargando...
        </div>
      ) : pagos.length === 0 ? (
        <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
          No hay pagos registrados
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {pagos.map(pago => (
            <div
              key={pago.id}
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
                    style={{ background: '#EAF3DE' }}
                  >
                    <DollarSign size={18} color="#3B6D11" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
                      {formatMoney(pago.monto)}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {pago.ordenes_trabajo?.clientes?.nombre}{' '}
                      {pago.ordenes_trabajo?.clientes?.apellido}
                    </p>
                  </div>
                </div>
                <Badge
                  label={pago.metodos_pago?.nombre || 'Efectivo'}
                  color={metodoBadgeColor[pago.metodo_pago_id] || 'green'}
                />
              </div>

              {/* Vehículo */}
              {pago.ordenes_trabajo?.vehiculos && (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {pago.ordenes_trabajo.vehiculos.marca}{' '}
                  {pago.ordenes_trabajo.vehiculos.modelo}{' '}
                  — {pago.ordenes_trabajo.vehiculos.patente}
                </p>
              )}

              {/* Datos secundarios */}
              <div
                className="flex flex-col gap-1.5 pt-2"
                style={{ borderTop: '0.5px solid var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <Calendar size={12} style={{ color: 'var(--text-tertiary)' }} />
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {formatDate(pago.fecha_pago)}
                  </span>
                </div>
                {pago.comprobante && (
                  <div className="flex items-center gap-2">
                    <CreditCard size={12} style={{ color: 'var(--text-tertiary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Comprobante: {pago.comprobante}
                    </span>
                  </div>
                )}
                {pago.observaciones && (
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {pago.observaciones}
                  </p>
                )}
              </div>

              {/* Acciones */}
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => handleVerHistorial(pago.orden_trabajo_id)}
                >
                  Ver historial
                </Button>
                <Button variant="secondary" onClick={() => openEdit(pago)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => handleDeleteClick(pago.id)}>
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
        title={editing ? 'Editar pago' : 'Registrar pago'}
      >
        <div className="flex flex-col gap-4">

          <FormField label="Orden de trabajo *" error={errors.orden_trabajo_id}>
            <select
              value={form.orden_trabajo_id}
              onChange={e => handleOrdenChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={selectStyle(errors.orden_trabajo_id)}
            >
              <option value="">Seleccioná una orden</option>
              {ordenes.map(o => (
                <option key={o.id} value={o.id}>
                  {o.vehiculos?.marca} {o.vehiculos?.modelo} — {o.clientes?.nombre}{' '}
                  {o.clientes?.apellido}
                </option>
              ))}
            </select>
          </FormField>

          {/* ── RESUMEN DE SALDO ──────────────────────────── */}
          {form.orden_trabajo_id && (
            <div
              className="rounded-xl p-3 flex flex-col gap-2"
              style={{ background: 'var(--bg-secondary)', border: '0.5px solid var(--border)' }}
            >
              {loadingOrdenInfo ? (
                <p className="text-xs text-center" style={{ color: 'var(--text-tertiary)' }}>
                  Cargando saldo...
                </p>
              ) : ordenInfo ? (
                <>
                  {ordenInfo.presupuesto ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          Total presupuestado
                        </span>
                        <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                          {formatMoney(ordenInfo.presupuesto.total || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          Ya cobrado
                        </span>
                        <span className="text-xs font-medium" style={{ color: '#3B6D11' }}>
                          {formatMoney(ordenInfo.resumen?.totalCobrado || 0)}
                        </span>
                      </div>
                      <div
                        className="flex justify-between pt-1"
                        style={{ borderTop: '0.5px solid var(--border)' }}
                      >
                        <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                          Saldo pendiente
                        </span>
                        {(() => {
                          const saldoBase = ordenInfo.resumen?.saldoPendiente || 0
                          const saldo = editing
                            ? saldoBase + Number(editing.monto || 0)
                            : saldoBase
                          return (
                            <span
                              className="text-sm font-medium"
                              style={{ color: saldo > 0 ? '#A32D2D' : '#27500A' }}
                            >
                              {formatMoney(saldo)}
                            </span>
                          )
                        })()}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-center" style={{ color: 'var(--text-tertiary)' }}>
                      Esta orden no tiene presupuesto asociado
                    </p>
                  )}
                </>
              ) : null}
            </div>
          )}

          <FormField label="Método de pago *" error={errors.metodo_pago_id}>
            <select
              value={form.metodo_pago_id}
              onChange={e => setForm({ ...form, metodo_pago_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={selectStyle(errors.metodo_pago_id)}
            >
              <option value="">Seleccioná un método</option>
              {metodosPago.map(m => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Monto *"
              error={errors.monto}
            >
              <Input
                type="number"
                value={form.monto}
                onChange={e => setForm({ ...form, monto: e.target.value })}
                placeholder="Ej: 15000"
                error={errors.monto}
                min={0}
                max={(() => {
                  if (!ordenInfo) return undefined
                  const saldoBase = ordenInfo.resumen?.saldoPendiente || 0
                  return editing ? saldoBase + Number(editing.monto || 0) : saldoBase
                })()}
              />
              {ordenInfo?.presupuesto && !errors.monto && (
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                  Máx.{' '}
                  {formatMoney(
                    editing
                      ? (ordenInfo.resumen?.saldoPendiente || 0) + Number(editing.monto || 0)
                      : (ordenInfo.resumen?.saldoPendiente || 0)
                  )}
                </p>
              )}
            </FormField>
            <FormField label="Fecha de pago">
              <Input
                type="date"
                value={form.fecha_pago}
                onChange={e => setForm({ ...form, fecha_pago: e.target.value })}
              />
            </FormField>
          </div>

          <FormField label="Comprobante">
            <Input
              value={form.comprobante}
              onChange={e => setForm({ ...form, comprobante: e.target.value })}
              placeholder="Número de comprobante (opcional)"
            />
          </FormField>

          <FormField label="Observaciones">
            <textarea
              value={form.observaciones}
              onChange={e => setForm({ ...form, observaciones: e.target.value })}
              placeholder="Observaciones adicionales..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{
                background: 'var(--bg-secondary)',
                border: '0.5px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </FormField>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" fullWidth onClick={handleClose}>
              Cancelar
            </Button>
            <Button fullWidth onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Registrar pago'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── MODAL HISTORIAL ────────────────────────────── */}
      <Modal
        open={historialOpen}
        onClose={handleCloseHistorial}
        title="Historial de pagos"
      >
        {loadingHistorial ? (
          <div className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>
            Cargando historial...
          </div>
        ) : historial ? (
          <div className="flex flex-col gap-4">

            {/* Resumen del presupuesto */}
            {historial.presupuesto && (
              <div
                className="rounded-xl p-4 flex flex-col gap-2"
                style={{
                  background: 'var(--bg-secondary)',
                  border: '0.5px solid var(--border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <p
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    Presupuesto
                  </p>
                  <Badge
                    label={historial.presupuesto.estados_presupuesto?.nombre || 'Borrador'}
                    color={
                      historial.presupuesto.estado_id === 3 ? 'green'
                      : historial.presupuesto.estado_id === 4 ? 'red'
                      : historial.presupuesto.estado_id === 2 ? 'blue'
                      : 'gray'
                    }
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Mano de obra
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                    {formatMoney(historial.presupuesto.mano_de_obra)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Materiales
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                    {formatMoney(historial.presupuesto.total_materiales)}
                  </span>
                </div>
                {Number(historial.presupuesto.descuento) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Descuento
                    </span>
                    <span className="text-xs font-medium" style={{ color: '#A32D2D' }}>
                      - {formatMoney(historial.presupuesto.descuento)}
                    </span>
                  </div>
                )}
                <div
                  className="flex justify-between pt-1"
                  style={{ borderTop: '0.5px solid var(--border)' }}
                >
                  <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                    Total presupuestado
                  </span>
                  <span className="text-sm font-medium" style={{ color: '#185FA5' }}>
                    {formatMoney(historial.presupuesto.total)}
                  </span>
                </div>
              </div>
            )}

            {/* Resumen de pagos */}
            <div
              className="rounded-xl p-4 flex flex-col gap-2"
              style={{ background: '#EAF3DE', border: '0.5px solid #C0DD97' }}
            >
              <div className="flex justify-between">
                <span className="text-xs font-medium" style={{ color: '#3B6D11' }}>
                  Total cobrado
                </span>
                <span className="text-sm font-medium" style={{ color: '#27500A' }}>
                  {formatMoney(historial.resumen.totalCobrado)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs font-medium" style={{ color: '#3B6D11' }}>
                  Saldo pendiente
                </span>
                <span
                  className="text-sm font-medium"
                  style={{
                    color: historial.resumen.saldoPendiente > 0 ? '#A32D2D' : '#27500A'
                  }}
                >
                  {formatMoney(historial.resumen.saldoPendiente)}
                </span>
              </div>
            </div>

            {/* Lista de pagos */}
            <div>
              <p
                className="text-xs font-medium uppercase tracking-wider mb-2"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Pagos registrados
              </p>
              {historial.pagos.length === 0 ? (
                <div
                  className="text-center py-4 rounded-xl text-xs"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-tertiary)',
                  }}
                >
                  No hay pagos registrados para esta orden
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {historial.pagos.map(pago => (
                    <div
                      key={pago.id}
                      className="rounded-xl p-3 flex items-center justify-between gap-3"
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '0.5px solid var(--border)',
                      }}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span
                          className="text-sm font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {formatMoney(pago.monto)}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          {formatDate(pago.fecha_pago)}
                          {pago.comprobante ? ` · #${pago.comprobante}` : ''}
                        </span>
                      </div>
                      <Badge
                        label={pago.metodos_pago?.nombre || 'Efectivo'}
                        color={metodoBadgeColor[pago.metodo_pago_id] || 'green'}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button variant="secondary" fullWidth onClick={handleCloseHistorial}>
              Cerrar
            </Button>
          </div>
        ) : (
          <div className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>
            No se pudo cargar el historial
          </div>
        )}
      </Modal>

      {/* ── CONFIRM MODAL ──────────────────────────────── */}
      <ConfirmModal
        open={confirmOpen}
        title="Eliminar pago"
        message="¿Estás seguro? Esta acción no se puede deshacer."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeletingId(null) }}
      />

    </div>
  )
}