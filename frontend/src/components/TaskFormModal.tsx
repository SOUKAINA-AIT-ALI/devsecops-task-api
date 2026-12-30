import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { useTasks } from '../context/TasksContext'

interface TaskFormModalProps {
  onClose: () => void
}

function TaskFormModal({ onClose }: TaskFormModalProps) {
  const { addTask } = useTasks()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    setError('')
    try {
      await addTask({ title: title.trim(), description: description.trim(), completed: false })
      onClose()
    } catch (err) {
      console.error('Erreur lors de la création :', err)
      setError('Impossible de créer la tâche. Vérifiez le backend et réessayez.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><h2 id="task-modal-title">Nouvelle tâche</h2><p>Ajoutez une activité à votre liste.</p></div>
          <button className="modal-close" onClick={onClose} disabled={saving} aria-label="Fermer">×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="task-title">Titre</label>
          <input id="task-title" value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex. Préparer la documentation" maxLength={150} required autoFocus />
          <label htmlFor="task-description">Description</label>
          <textarea id="task-description" value={description} onChange={event => setDescription(event.target.value)} placeholder="Décrivez votre tâche..." rows={3} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose} disabled={saving}>Annuler</button>
            <button type="submit" className="primary-button" disabled={saving || !title.trim()}>
              <Plus size={17} /> {saving ? 'Création...' : 'Créer la tâche'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskFormModal
