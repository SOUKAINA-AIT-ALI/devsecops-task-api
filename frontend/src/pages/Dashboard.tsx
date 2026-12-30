import { useMemo, useState } from 'react'
import { CheckCircle2, Circle, Clock3, ListTodo, Pencil, Plus, Search, TrendingUp, Trash2 } from 'lucide-react'
import DeleteTaskModal from '../components/DeleteTaskModal'
import TaskFormModal from '../components/TaskFormModal'
import { useTasks } from '../context/TasksContext'
import type { Task } from '../services/taskService'

function formatDeadline(deadline: string | null) {
  return deadline ? new Date(`${deadline}T00:00:00`).toLocaleDateString('fr-FR') : 'Sans échéance'
}

function Dashboard() {
  const { tasks, loading, error, updateTask, removeTask } = useTasks()
  const [activeFilter, setActiveFilter] = useState('Toutes')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [actionError, setActionError] = useState('')
  const completed = tasks.filter(task => task.completed).length
  const pending = tasks.length - completed
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  const filteredTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = activeFilter === 'Toutes' || (activeFilter === 'Terminées' && task.completed) || (activeFilter === 'En cours' && !task.completed)
    const matchesSearch = `${task.title} ${task.description ?? ''}`.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  }), [tasks, activeFilter, search])

  async function toggleTask(id: number, completedValue: boolean) {
    const task = tasks.find(item => item.id === id)
    if (!task) return
    setActionError('')
    try {
      await updateTask(id, { title: task.title, description: task.description ?? '', completed: !completedValue, deadline: task.deadline })
    } catch (err) {
      console.error('Erreur de modification :', err)
      setActionError('Impossible de modifier cette tâche.')
    }
  }

  async function deleteTask(id: number) {
    setActionError('')
    await removeTask(id)
  }

  return (
    <div className="page-content">
      {(error || actionError) && <div className="error-banner" role="alert">{actionError || error}</div>}
      <section className="welcome-section">
        <div>
          <p className="eyebrow">VOTRE ESPACE DE TRAVAIL</p>
          <h1>Bonjour, Fatima Zahra <span>✦</span></h1>
          <p className="welcome-subtitle">Voici un aperçu de vos tâches et de votre progression.</p>
        </div>
        <button className="primary-button" onClick={() => { setEditingTask(null); setShowForm(true) }}><Plus size={19} /> Nouvelle tâche</button>
      </section>

      <section className="stats-grid">
        <article className="stat-card"><div className="stat-top"><span className="stat-icon purple"><ListTodo size={20} /></span><span className="stat-caption">Total des tâches</span></div><strong className="stat-number">{tasks.length}</strong><span className="stat-description">Tâches dans votre espace</span></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon green"><CheckCircle2 size={20} /></span><span className="stat-caption">Terminées</span></div><strong className="stat-number">{completed}</strong><span className="stat-description">Tâches accomplies</span></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon orange"><Clock3 size={20} /></span><span className="stat-caption">En cours</span></div><strong className="stat-number">{pending}</strong><span className="stat-description">À réaliser</span></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon blue"><TrendingUp size={20} /></span><span className="stat-caption">Progression</span></div><strong className="stat-number">{progress}%</strong><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div></article>
      </section>

      <section className="tasks-section">
        <div className="section-heading">
          <div><h2>Mes tâches</h2><p>Organisez votre travail et suivez vos activités.</p></div>
          <button className="secondary-button" onClick={() => { setEditingTask(null); setShowForm(true) }}><Plus size={17} /> Ajouter</button>
        </div>
        <div className="task-toolbar">
          <div className="filter-tabs">{['Toutes', 'En cours', 'Terminées'].map(filter => <button key={filter} className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
          <label className="search-box task-search"><Search size={18} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher une tâche..." /></label>
          <span className="task-count">{filteredTasks.length} tâche(s)</span>
        </div>
        <div className="task-list">
          {loading ? <div className="empty-state"><strong>Chargement des tâches...</strong></div> : filteredTasks.length === 0 ? <div className="empty-state"><ListTodo size={32} /><strong>Aucune tâche trouvée</strong><p>Ajoutez une tâche ou modifiez votre recherche.</p></div> : filteredTasks.map(task => (
            <article className={`task-item ${task.completed ? 'task-completed' : ''}`} key={task.id}>
              <button className="task-check" onClick={() => void toggleTask(task.id, task.completed)} aria-label={task.completed ? 'Marquer comme non terminée' : 'Terminer la tâche'}>{task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}</button>
              <div className="task-details"><strong>{task.title}</strong><p>{task.description || 'Aucune description'}</p></div>
              <span className={`status-pill ${task.completed ? 'status-done' : 'status-pending'}`}>{task.completed ? 'Terminée' : 'En cours'}</span>
              <span className="task-date">{formatDeadline(task.deadline)}</span>
              <div className="task-actions">
                <button className="edit-button" onClick={() => { setEditingTask(task); setShowForm(true) }} aria-label={`Modifier ${task.title}`} title="Modifier"><Pencil size={17} /></button>
                <button className="delete-button" onClick={() => setDeletingTask(task)} aria-label={`Supprimer ${task.title}`} title="Supprimer"><Trash2 size={18} /></button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <footer className="footer"><span>© 2026 TaskFlow</span><span>Gestion des tâches · DevSecOps Project</span></footer>
      {showForm && <TaskFormModal key={editingTask?.id ?? 'new'} task={editingTask ?? undefined} onClose={() => setShowForm(false)} />}
      {deletingTask && <DeleteTaskModal title={deletingTask.title} onClose={() => setDeletingTask(null)} onConfirm={() => deleteTask(deletingTask.id)} />}
    </div>
  )
}

export default Dashboard
