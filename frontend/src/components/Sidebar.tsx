import {
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  ListTodo,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

interface SidebarProps {
  taskCount: number
  menuOpen: boolean
  onNavigate: () => void
}

function Sidebar({ taskCount, menuOpen, onNavigate }: SidebarProps) {
  return (
    <>
      {menuOpen && <button className="sidebar-backdrop" aria-label="Fermer le menu" onClick={onNavigate} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><CheckSquare size={23} /></div>
          <span>Task<span className="brand-accent">Flow</span></span>
        </div>

        <div className="nav-section">
          <p className="nav-label">MENU PRINCIPAL</p>
          <NavLink to="/dashboard" onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={19} /> Dashboard
          </NavLink>
          <NavLink to="/tasks" onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <ListTodo size={19} /> Mes tâches <span className="nav-count">{taskCount}</span>
          </NavLink>
          <NavLink to="/calendar" onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <CalendarDays size={19} /> Calendrier
          </NavLink>
        </div>

        <div className="sidebar-bottom">
          <NavLink to="/security" onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><ShieldCheck size={19} /> Sécurité</NavLink>
          <NavLink to="/settings" onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Settings size={19} /> Paramètres
          </NavLink>
          <div className="upgrade-card">
            <div className="upgrade-icon"><TrendingUp size={20} /></div>
            <strong>Restez organisé !</strong>
            <p>Suivez votre progression et atteignez vos objectifs.</p>
          </div>
          <div className="user-profile">
            <div className="avatar">FZ</div>
            <div className="user-info"><strong>TaskFlow user</strong><span>Compte personnel</span></div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
