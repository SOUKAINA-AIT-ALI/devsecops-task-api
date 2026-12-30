import { useState } from 'react'
import { Bell, LogOut, Menu } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useTasks } from '../context/TasksContext'
import { useAuth } from '../auth/AuthContext'
import { useNavigate } from 'react-router-dom'
import '../App.css'

const pageNames: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/tasks': 'Mes tâches',
  '/calendar': 'Calendrier',
  '/settings': 'Paramètres',
  '/security': 'Sécurité',
}

function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { tasks } = useTasks()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const pageName = pageNames[location.pathname] ?? 'Dashboard'

  return (
    <div className="app-layout">
      <Sidebar taskCount={tasks.length} menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(open => !open)} aria-label="Ouvrir le menu">
            <Menu size={22} />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> {pageName}</div>
          <div className="topbar-actions">
            <span className="workspace-label">{user?.fullName ?? 'TaskFlow Workspace'}</span>
            <button className="icon-button" aria-label="Se déconnecter" title="Se déconnecter" onClick={() => { logout(); navigate('/login', { replace: true }) }}><LogOut size={18}/></button>
            <button className="icon-button" aria-label="Notifications" title="Notifications">
              <Bell size={19} /><span className="notification-dot" />
            </button>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
