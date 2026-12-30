import { CalendarDays, CheckCircle2, Circle } from 'lucide-react'
import { useTasks } from '../context/TasksContext'

function Calendar() {
  const { tasks, loading, error } = useTasks()
  const completed = tasks.filter(task => task.completed).length
  const pending = tasks.length - completed

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div><p className="eyebrow">PLANIFICATION</p><h1>Calendrier</h1><p className="welcome-subtitle">Consultez votre charge de travail et l'état de vos activités.</p></div>
      </section>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <section className="stats-grid calendar-stats">
        <article className="stat-card"><span className="stat-caption">Toutes les tâches</span><strong className="stat-number">{tasks.length}</strong></article>
        <article className="stat-card"><span className="stat-caption">À réaliser</span><strong className="stat-number">{pending}</strong></article>
        <article className="stat-card"><span className="stat-caption">Terminées</span><strong className="stat-number">{completed}</strong></article>
      </section>
      <section className="tasks-section">
        <div className="section-heading"><div><h2><CalendarDays size={19} /> Agenda des tâches</h2><p>Vue des activités enregistrées dans votre espace.</p></div></div>
        <div className="info-banner">Le backend actuel ne contient pas encore de champ de date d'échéance. Les tâches sont donc affichées ici sans être affectées à un jour précis.</div>
        <div className="task-list">
          {loading ? <div className="empty-state">Chargement des tâches...</div> : tasks.length === 0 ? <div className="empty-state"><CalendarDays size={32} /><strong>Aucune activité planifiée</strong><p>Les tâches que vous créerez apparaîtront ici.</p></div> : tasks.map(task => (
            <article className={`task-item ${task.completed ? 'task-completed' : ''}`} key={task.id}>
              {task.completed ? <CheckCircle2 className="calendar-task-icon done" size={21} /> : <Circle className="calendar-task-icon" size={21} />}
              <div className="task-details"><strong>{task.title}</strong><p>{task.description || 'Aucune description'}</p></div>
              <span className="task-date">Date non définie</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Calendar
