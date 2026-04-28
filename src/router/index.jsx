import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout.jsx'
import Dashboard     from '../pages/Dashboard.jsx'
import Clientes      from '../pages/Clientes.jsx'
import Vehiculos     from '../pages/Vehiculos.jsx'
import Ordenes       from '../pages/Ordenes.jsx'
import Pagos         from '../pages/Pagos.jsx'
import Presupuestos  from '../pages/Presupuestos.jsx'
import Materiales    from '../pages/Materiales.jsx'
import Mecanicos     from '../pages/Mecanicos.jsx'


export default function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"    element={<Dashboard />}    />
        <Route path="/clientes"     element={<Clientes />}     />
        <Route path="/vehiculos"    element={<Vehiculos />}    />
        <Route path="/ordenes"      element={<Ordenes />}      />
        <Route path="/presupuestos" element={<Presupuestos />} />
        <Route path="/pagos"        element={<Pagos />}        />
        <Route path="/materiales"   element={<Materiales />}   />
        <Route path="/mecanicos"    element={<Mecanicos />}    />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}