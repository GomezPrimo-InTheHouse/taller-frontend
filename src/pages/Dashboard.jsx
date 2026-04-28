import { useEffect, useState } from 'react'
import { Users, Car, DollarSign, FileText } from 'lucide-react'
import KpiCard from '../components/ui/KpiCard.jsx'
import OrderRow from '../components/ui/OrderRow.jsx'
import BarChart from '../components/ui/BarChart.jsx'
import api from '../api/axios.js'
import { formatMoney } from '../lib/utils.js'

export default function Dashboard() {
  // Estados para los datos del dashboard
  const [clientes,  setClientes]  = useState([])
  const [vehiculos, setVehiculos] = useState([])
  const [ordenes,   setOrdenes]   = useState([])
  const [pagos,     setPagos]     = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    // Cargamos todos los datos en paralelo para mayor velocidad
    const fetchData = async () => {
      try {
        const [c, v, o, p] = await Promise.all([
          api.get('/clientes'),
          api.get('/vehiculos'),
          api.get('/ordenes'),
          api.get('/pagos'),
        ])

        setClientes(c.data.data  || [])
        setVehiculos(v.data.data || [])
        setOrdenes(o.data.data   || [])
        setPagos(p.data.data     || [])
      } catch (err) {
        console.error('Error cargando dashboard:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // ── CÁLCULOS DE KPIs ──────────────────────────────────────

  // Total cobrado — suma de todos los pagos
  const totalCobrado = pagos.reduce((acc, p) => acc + Number(p.monto || 0), 0)

  // Presupuestos pendientes de aprobar
  const ordenesPendientes = ordenes.filter(o => o.estado_id === 1).length

  // Órdenes activas — las que no están entregadas ni canceladas
  const ordenesActivas = ordenes.filter(o => o.estado_id !== 5 && o.estado_id !== 6)

  // Trabajos por mecánico para las barras
  const trabajosPorMecanico = ordenes.reduce((acc, o) => {
    const nombre = o.mecanicos?.nombre || 'Sin asignar'
    acc[nombre] = (acc[nombre] || 0) + 1
    return acc
  }, {})

  const mecanicosArray = Object.entries(trabajosPorMecanico)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)

  const maxTrabajos = mecanicosArray[0]?.[1] || 1

  if (loading) {
    return (
      <div
        className="flex items-center justify-center h-64"
        style={{ color: 'var(--text-secondary)' }}
      >
        <div className="text-sm">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="p-4 flex flex-col gap-4">

      {/* ── KPIs ─────────────────────────────────────────── */}
      <div>
        <p
          className="text-xs font-medium uppercase tracking-wider mb-3"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Resumen general
        </p>
        <div className="grid grid-cols-2 gap-3">
          <KpiCard
            icon={Users}
            iconBg="#E6F1FB"
            iconColor="#185FA5"
            value={clientes.length}
            label="Clientes"
            delta={`${clientes.length} registrados`}
            deltaUp={true}
          />
          <KpiCard
            icon={Car}
            iconBg="#FAEEDA"
            iconColor="#854F0B"
            value={vehiculos.length}
            label="Vehículos"
            delta={`${vehiculos.length} registrados`}
            deltaUp={true}
          />
          <KpiCard
            icon={DollarSign}
            iconBg="#EAF3DE"
            iconColor="#3B6D11"
            value={formatMoney(totalCobrado)}
            label="Cobrado"
            delta="total acumulado"
            deltaUp={true}
          />
          <KpiCard
            icon={FileText}
            iconBg="#FCEBEB"
            iconColor="#A32D2D"
            value={ordenesPendientes}
            label="Pendientes"
            delta={`${ordenesPendientes} órdenes`}
            deltaUp={false}
          />
        </div>
      </div>

      {/* ── ÓRDENES ACTIVAS ──────────────────────────────── */}
      <div
        className="rounded-xl p-4"
        style={{
          background: 'var(--bg-primary)',
          border: '0.5px solid var(--border)',
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            Órdenes activas
          </p>
          <span
            className="text-xs font-medium px-2 py-1 rounded-full"
            style={{ background: '#E6F1FB', color: '#0C447C' }}
          >
            {ordenesActivas.length} en curso
          </span>
        </div>

        {ordenesActivas.length === 0 ? (
          <p className="text-sm py-4 text-center" style={{ color: 'var(--text-tertiary)' }}>
            No hay órdenes activas
          </p>
        ) : (
          ordenesActivas.slice(0, 5).map(orden => (
            <OrderRow key={orden.id} orden={orden} />
          ))
        )}
      </div>

      {/* ── TRABAJOS POR MECÁNICO ────────────────────────── */}
      {mecanicosArray.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'var(--bg-primary)',
            border: '0.5px solid var(--border)',
          }}
        >
          <p
            className="text-sm font-medium mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            Trabajos por mecánico
          </p>
          {mecanicosArray.map(([nombre, cantidad]) => (
            <BarChart
              key={nombre}
              label={nombre}
              value={cantidad}
              max={maxTrabajos}
              color={nombre === 'Sin asignar' ? '#94a3b8' : '#378ADD'}
            />
          ))}
        </div>
      )}

    </div>
  )
}