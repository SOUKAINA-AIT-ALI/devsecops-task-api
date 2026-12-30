
import { useEffect, useState, type FormEvent } from 'react'
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Settings,
  Search,
  Bell,
  Plus,
  MoreHorizontal,
  Clock3,
  CheckCircle2,
  Circle,
  ListTodo,
  TrendingUp,
  Menu,
} from 'lucide-react'

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask as deleteTaskApi,
  type Task as ApiTask,
} from './services/taskService'

import './App.css'

type Task = ApiTask & {
  priority: 'Haute' | 'Moyenne' | 'Basse'
  date: string
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [activeFilter, setActiveFilter] = useState('Toutes')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newPriority, setNewPriority] =
      useState<Task['priority']>('Moyenne')

  const [menuOpen, setMenuOpen] = useState(false)

  // Charger les tâches depuis le backend au démarrage
  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true)
        setError('')

        const data = await getTasks()

        setTasks(
            data.map((task) => ({
              ...task,
              priority: 'Moyenne' as const,
              date: '—',
            })),
        )
      } catch (err) {
        console.error('Erreur de chargement des tâches :', err)
        setError(
            'Impossible de charger les tâches. Vérifiez que le backend Spring Boot est démarré.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadTasks()
  }, [])

  // Calcul des statistiques
  const completed = tasks.filter((task) => task.completed).length
  const pending = tasks.length - completed

  const progress = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0

  // Recherche et filtres
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
        activeFilter === 'Toutes' ||
        (activeFilter === 'Terminées' && task.completed) ||
        (activeFilter === 'En cours' && !task.completed)

    const matchesSearch = `${task.title} ${task.description}`
        .toLowerCase()
        .includes(search.toLowerCase())

    return matchesFilter && matchesSearch
  })

  // Modifier le statut d'une tâche
  async function toggleTask(id: number) {
    const currentTask = tasks.find((task) => task.id === id)

    if (!currentTask) return

    try {
      setError('')

      const updated = await updateTask(id, {
        title: currentTask.title,
        description: currentTask.description,
        completed: !currentTask.completed,
      })

      setTasks((current) =>
          current.map((task) =>
              task.id === id
                  ? {
                    ...updated,
                    priority: task.priority,
                    date: task.date,
                  }
                  : task,
          ),
      )
    } catch (err) {
      console.error('Erreur de modification :', err)
      setError('Impossible de modifier cette tâche.')
    }
  }

  // Ajouter une tâche
  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!newTitle.trim()) return

    try {
      setError('')

      const created = await createTask({
        title: newTitle.trim(),
        description: newDescription.trim(),
        completed: false,
      })

      const task: Task = {
        ...created,
        priority: newPriority,
        date: "Aujourd'hui",
      }

      setTasks((current) => [task, ...current])

      setNewTitle('')
      setNewDescription('')
      setNewPriority('Moyenne')
      setShowForm(false)
      setActiveFilter('Toutes')
    } catch (err) {
      console.error("Erreur lors de l'ajout :", err)
      setError("Impossible d'ajouter la tâche.")
    }
  }

  // Supprimer une tâche
  async function deleteTask(id: number) {
    try {
      setError('')

      await deleteTaskApi(id)

      setTasks((current) =>
          current.filter((task) => task.id !== id),
      )
    } catch (err) {
      console.error('Erreur de suppression :', err)
      setError('Impossible de supprimer cette tâche.')
    }
  }

  return (
      <div className="app-layout">
        {/* Sidebar */}
        <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
          <div className="brand">
            <div className="brand-icon">
              <CheckSquare size={23} />
            </div>
            <span>
            Task<span className="brand-accent">Flow</span>
          </span>
          </div>

          <div className="nav-section">
            <p className="nav-label">MENU PRINCIPAL</p>

            <a className="nav-link active" href="#dashboard">
              <LayoutDashboard size={19} />
              Dashboard
            </a>

            <a className="nav-link" href="#tasks">
              <ListTodo size={19} />
              Mes tâches
              <span className="nav-count">{tasks.length}</span>
            </a>

            <a className="nav-link" href="#tasks">
              <CalendarDays size={19} />
              Calendrier
            </a>
          </div>

          <div className="sidebar-bottom">
            <a className="nav-link" href="#settings">
              <Settings size={19} />
              Paramètres
            </a>

            <div className="upgrade-card">
              <div className="upgrade-icon">
                <TrendingUp size={20} />
              </div>
              <strong>Restez organisé !</strong>
              <p>
                Suivez votre progression et atteignez vos objectifs.
              </p>
            </div>

            <div className="user-profile">
              <div className="avatar">FZ</div>
              <div className="user-info">
                <strong>Fatima Zahra</strong>
                <span>Administratrice</span>
              </div>
              <MoreHorizontal size={20} />
            </div>
          </div>
        </aside>

        {/* Contenu principal */}
        <main className="main-content" id="dashboard">
          <header className="topbar">
            <button
                className="mobile-menu"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Ouvrir le menu"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              Workspace <span>/</span> Dashboard
            </div>

            <div className="topbar-actions">
              <label className="search-box">
                <Search size={18} />
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Rechercher une tâche..."
                />
              </label>

              <button
                  className="icon-button"
                  aria-label="Notifications"
              >
                <Bell size={19} />
                <span className="notification-dot" />
              </button>
            </div>
          </header>

          <div className="page-content">
            {/* Message d'erreur */}
            {error && (
                <div
                    role="alert"
                    style={{
                      padding: '12px 16px',
                      marginBottom: '16px',
                      background: '#fee2e2',
                      color: '#b91c1c',
                      borderRadius: '8px',
                    }}
                >
                  {error}
                </div>
            )}

            {/* Bienvenue */}
            <section className="welcome-section">
              <div>
                <p className="eyebrow">VOTRE ESPACE DE TRAVAIL</p>
                <h1>
                  Bonjour, Fatima Zahra <span>✦</span>
                </h1>
                <p className="welcome-subtitle">
                  Voici un aperçu de vos tâches et de votre progression.
                </p>
              </div>

              <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
              >
                <Plus size={19} />
                Nouvelle tâche
              </button>
            </section>

            {/* Statistiques */}
            <section className="stats-grid">
              <article className="stat-card">
                <div className="stat-top">
                <span className="stat-icon purple">
                  <ListTodo size={20} />
                </span>
                  <span className="stat-caption">Total des tâches</span>
                </div>
                <strong className="stat-number">{tasks.length}</strong>
                <span className="stat-description">
                Tâches dans votre espace
              </span>
              </article>

              <article className="stat-card">
                <div className="stat-top">
                <span className="stat-icon green">
                  <CheckCircle2 size={20} />
                </span>
                  <span className="stat-caption">Terminées</span>
                </div>
                <strong className="stat-number">{completed}</strong>
                <span className="stat-description">
                Tâches accomplies
              </span>
              </article>

              <article className="stat-card">
                <div className="stat-top">
                <span className="stat-icon orange">
                  <Clock3 size={20} />
                </span>
                  <span className="stat-caption">En cours</span>
                </div>
                <strong className="stat-number">{pending}</strong>
                <span className="stat-description">À réaliser</span>
              </article>

              <article className="stat-card">
                <div className="stat-top">
                <span className="stat-icon blue">
                  <TrendingUp size={20} />
                </span>
                  <span className="stat-caption">Progression</span>
                </div>
                <strong className="stat-number">{progress}%</strong>
                <div className="progress-track">
                  <div
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                  />
                </div>
              </article>
            </section>

            {/* Liste des tâches */}
            <section className="tasks-section" id="tasks">
              <div className="section-heading">
                <div>
                  <h2>Mes tâches</h2>
                  <p>
                    Organisez votre travail et suivez vos activités.
                  </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={() => setShowForm(true)}
                >
                  <Plus size={17} />
                  Ajouter
                </button>
              </div>

              <div className="task-toolbar">
                <div className="filter-tabs">
                  {['Toutes', 'En cours', 'Terminées'].map((filter) => (
                      <button
                          key={filter}
                          className={`filter-tab ${
                              activeFilter === filter ? 'selected' : ''
                          }`}
                          onClick={() => setActiveFilter(filter)}
                      >
                        {filter}
                      </button>
                  ))}
                </div>

                <span className="task-count">
                {filteredTasks.length} tâche(s)
              </span>
              </div>

              <div className="task-list">
                {loading ? (
                    <div className="empty-state">
                      <strong>Chargement des tâches...</strong>
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className="empty-state">
                      <ListTodo size={32} />
                      <strong>Aucune tâche trouvée</strong>
                      <p>
                        Ajoutez une tâche ou modifiez votre recherche.
                      </p>
                    </div>
                ) : (
                    filteredTasks.map((task) => (
                        <article
                            className={`task-item ${
                                task.completed ? 'task-completed' : ''
                            }`}
                            key={task.id}
                        >
                          <button
                              className="task-check"
                              onClick={() => toggleTask(task.id)}
                              aria-label={
                                task.completed
                                    ? 'Marquer comme non terminée'
                                    : 'Terminer la tâche'
                              }
                          >
                            {task.completed ? (
                                <CheckCircle2 size={22} />
                            ) : (
                                <Circle size={22} />
                            )}
                          </button>

                          <div className="task-details">
                            <strong>{task.title}</strong>
                            <p>
                              {task.description || 'Aucune description'}
                            </p>
                          </div>

                          <span
                              className={`priority priority-${task.priority.toLowerCase()}`}
                          >
                      {task.priority}
                    </span>

                          <span className="task-date">{task.date}</span>

                          <button
                              className="delete-button"
                              onClick={() => deleteTask(task.id)}
                              aria-label="Supprimer la tâche"
                              title="Supprimer"
                          >
                            <MoreHorizontal size={20} />
                          </button>
                        </article>
                    ))
                )}
              </div>
            </section>

            <footer className="footer">
              <span>© 2026 TaskFlow</span>
              <span>Gestion des tâches · DevSecOps Project</span>
            </footer>
          </div>
        </main>

        {/* Fenêtre d'ajout */}
        {showForm && (
            <div
                className="modal-overlay"
                onClick={() => setShowForm(false)}
            >
              <div
                  className="modal"
                  onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-heading">
                  <div>
                    <h2>Nouvelle tâche</h2>
                    <p>Ajoutez une activité à votre liste.</p>
                  </div>

                  <button
                      className="modal-close"
                      onClick={() => setShowForm(false)}
                      aria-label="Fermer"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={addTask}>
                  <label htmlFor="task-title">Titre</label>
                  <input
                      id="task-title"
                      value={newTitle}
                      onChange={(event) => setNewTitle(event.target.value)}
                      placeholder="Ex. Préparer la documentation"
                      required
                  />

                  <label htmlFor="task-description">Description</label>
                  <textarea
                      id="task-description"
                      value={newDescription}
                      onChange={(event) =>
                          setNewDescription(event.target.value)
                      }
                      placeholder="Décrivez votre tâche..."
                      rows={3}
                  />

                  <label htmlFor="task-priority">Priorité</label>
                  <select
                      id="task-priority"
                      value={newPriority}
                      onChange={(event) =>
                          setNewPriority(
                              event.target.value as Task['priority'],
                          )
                      }
                  >
                    <option>Haute</option>
                    <option>Moyenne</option>
                    <option>Basse</option>
                  </select>

                  <div className="modal-actions">
                    <button
                        type="button"
                        className="cancel-button"
                        onClick={() => setShowForm(false)}
                    >
                      Annuler
                    </button>

                    <button type="submit" className="primary-button">
                      <Plus size={17} />
                      Créer la tâche
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  )
}

export default App
