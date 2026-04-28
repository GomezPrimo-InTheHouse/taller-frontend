import { Outlet } from 'react-router-dom'
import TopBar from './TopBar.jsx'
import BottomBar from './BottomBar.jsx'
import Sidebar from './Sidebar.jsx'

export default function AppLayout() {
  return (
    <div
      className="min-h-screen"
      style={{ background: 'var(--bg-secondary)' }}
    >
      {/* ── DESKTOP: sidebar fijo a la izquierda ── */}
      <div className="hidden md:flex">

        {/* Sidebar */}
        <Sidebar />

        {/* Contenido principal desktop */}
        <div className="flex-1 flex flex-col min-h-screen">
          <TopBar />
          <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>

      {/* ── MOBILE: topbar + bottom bar ── */}
      <div className="md:hidden">
        <TopBar />
        <main className="pb-20">
          <Outlet />
        </main>
        <BottomBar />
      </div>
    </div>
  )
}