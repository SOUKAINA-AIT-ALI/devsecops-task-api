import { useState } from 'react'
import { Bell, Palette, Settings as SettingsIcon, User, ShieldCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

function Settings() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState(true)
  const [compactView, setCompactView] = useState(false)

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div><p className="eyebrow">PERSONNALISATION</p><h1>Paramètres</h1><p className="welcome-subtitle">Gérez vos préférences et votre espace de travail.</p></div>
      </section>
      <section className="tasks-section settings-section">
        <div className="section-heading"><div><h2>Préférences générales</h2><p>Ces préférences sont locales à cette session. Le backend ne propose pas encore d'API de paramètres.</p></div></div>
        <div className="settings-list">
          <article className="setting-item"><div className="setting-icon"><User size={21} /></div><div className="task-details"><strong>Profil utilisateur</strong><p>{user?.fullName} · {user?.email}</p></div><span className="setting-value">Profil actuel</span></article>
          <article className="setting-item"><div className="setting-icon"><Bell size={21} /></div><div className="task-details"><strong>Notifications</strong><p>Activer ou désactiver les indicateurs de notification dans l'interface.</p></div><label className="switch-control"><input type="checkbox" checked={notifications} onChange={event => setNotifications(event.target.checked)} /><span className="switch-slider" /><span className="sr-only">Activer les notifications</span></label></article>
          <article className="setting-item"><div className="setting-icon"><Palette size={21} /></div><div className="task-details"><strong>Affichage compact</strong><p>Réduire l'espacement visuel des éléments de tâche.</p></div><label className="switch-control"><input type="checkbox" checked={compactView} onChange={event => setCompactView(event.target.checked)} /><span className="switch-slider" /><span className="sr-only">Activer l'affichage compact</span></label></article>
          <article className="setting-item"><div className="setting-icon"><SettingsIcon size={21} /></div><div className="task-details"><strong>Application</strong><p>TaskFlow · Gestion des tâches · Projet DevSecOps</p></div><span className="setting-value">Version 1.0</span></article>
        </div>
        <article className="setting-item security-setting"><div className="setting-icon"><ShieldCheck size={21}/></div><div className="task-details"><strong>Sécurité du compte</strong><p>Authentification JWT, mot de passe haché avec BCrypt et tâches isolées par utilisateur.</p></div><span className="setting-value">Activée</span></article>
        <p className="settings-feedback" aria-live="polite">Notifications : {notifications ? 'activées' : 'désactivées'} · Affichage compact : {compactView ? 'activé' : 'désactivé'}</p>
      </section>
    </div>
  )
}

export default Settings
