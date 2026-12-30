import { useState, type FormEvent } from 'react'
import { Plus, Save } from 'lucide-react'
import { useTasks } from '../context/TasksContext'
import type { Task } from '../services/taskService'

interface TaskFormModalProps {
  onClose: () => void
  task?: Task
}

function TaskFormModal({ onClose, task }: TaskFormModalProps) {
  const { addTask, updateTask } = useTasks()
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [deadline, setDeadline] = useState(task?.deadline ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    setError('')
    try {
      const request = { title: title.trim(), description: description.trim(), completed: task?.completed ?? false, deadline: deadline || null }
      if (task) {
        await updateTask(task.id, request)
      } else {
        await addTask(request)
      }
      onClose()
    } catch (err) {
      console.error(task ? 'Erreur lors de la modification :' : 'Erreur lors de la création :', err)
      setError(task ? 'Impossible de modifier la tâche. Vérifiez le backend et réessayez.' : 'Impossible de créer la tâche. Vérifiez le backend et réessayez.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><h2 id="task-modal-title">{task ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2><p>{task ? 'Mettez à jour les détails de cette tâche.' : 'Ajoutez une activité à votre liste.'}</p></div>
          <button className="modal-close" onClick={onClose} disabled={saving} aria-label="Fermer">×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="task-title">Titre</label>
          <input id="task-title" value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex. Préparer la documentation" maxLength={150} required autoFocus />
          <label htmlFor="task-description">Description</label>
          <textarea id="task-description" value={description} onChange={event => setDescription(event.target.value)} placeholder="Décrivez votre tâche..." rows={3} />
          <label htmlFor="task-deadline">Date limite *</label>
          <input id="task-deadline" type="date" value={deadline} onChange={event => setDeadline(event.target.value)} required />
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose} disabled={saving}>Annuler</button>
            <button type="submit" className="primary-button" disabled={saving || !title.trim()}>
              {task ? <Save size={17} /> : <Plus size={17} />} {saving ? (task ? 'Enregistrement...' : 'Création...') : (task ? 'Enregistrer' : 'Créer la tâche')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskFormModal
