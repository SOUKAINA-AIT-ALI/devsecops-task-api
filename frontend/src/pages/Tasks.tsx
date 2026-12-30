import { useMemo, useState } from 'react'
import { CheckCircle2, Circle, ListTodo, Plus, Search, Trash2 } from 'lucide-react'
import TaskFormModal from '../components/TaskFormModal'
import { useTasks } from '../context/TasksContext'

function Tasks() {
  const { tasks, loading, error, updateTask, removeTask } = useTasks()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Toutes')
  const [showForm, setShowForm] = useState(false)
  const [actionError, setActionError] = useState('')

  const filteredTasks = useMemo(() => tasks.filter(task => {
    const matchesSearch = `${task.title} ${task.description ?? ''}`.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'Toutes' || (filter === 'En cours' && !task.completed) || (filter === 'Terminées' && task.completed)
    return matchesSearch && matchesFilter
  }), [tasks, search, filter])

  async function toggleTask(id: number, completed: boolean) {
    const task = tasks.find(item => item.id === id)
    if (!task) return
    setActionError('')
    try {
      await updateTask(id, { title: task.title, description: task.description ?? '', completed: !completed })
    } catch (err) {
      console.error('Erreur de modification :', err)
      setActionError('Impossible de modifier le statut de cette tâche.')
    }
  }

  async function deleteTask(id: number) {
    if (!window.confirm('Voulez-vous vraiment supprimer cette tâche ?')) return
    setActionError('')
    try {
      await removeTask(id)
    } catch (err) {
      console.error('Erreur de suppression :', err)
      setActionError('Impossible de supprimer cette tâche.')
    }
  }

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div><p className="eyebrow">ORGANISATION</p><h1>Mes tâches</h1><p className="welcome-subtitle">Retrouvez, recherchez et gérez toutes vos tâches.</p></div>
        <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={18} /> Nouvelle tâche</button>
      </section>
      {(error || actionError) && <div className="error-banner" role="alert">{actionError || error}</div>}
      <section className="tasks-section">
        <div className="task-toolbar task-toolbar-top">
          <div className="filter-tabs">{['Toutes', 'En cours', 'Terminées'].map(item => <button key={item} className={`filter-tab ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item}</button>)}</div>
          <label className="search-box task-search"><Search size={18} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher une tâche..." /></label>
          <span className="task-count">{filteredTasks.length} / {tasks.length}</span>
        </div>
        <div className="task-list">
          {loading ? <div className="empty-state">Chargement des tâches...</div> : filteredTasks.length === 0 ? <div className="empty-state"><ListTodo size={32} /><strong>Aucune tâche trouvée</strong><p>Essayez une autre recherche ou ajoutez une tâche.</p></div> : filteredTasks.map(task => (
            <article className={`task-item ${task.completed ? 'task-completed' : ''}`} key={task.id}>
              <button className="task-check" onClick={() => void toggleTask(task.id, task.completed)} aria-label="Modifier le statut">{task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}</button>
              <div className="task-details"><strong>{task.title}</strong><p>{task.description || 'Aucune description'}</p></div>
              <span className={`status-pill ${task.completed ? 'status-done' : 'status-pending'}`}>{task.completed ? 'Terminée' : 'En cours'}</span>
              <button className="delete-button" onClick={() => void deleteTask(task.id)} aria-label={`Supprimer ${task.title}`} title="Supprimer"><Trash2 size={18} /></button>
            </article>
          ))}
        </div>
      </section>
      {showForm && <TaskFormModal onClose={() => setShowForm(false)} />}
    </div>
  )
}

export default Tasks
