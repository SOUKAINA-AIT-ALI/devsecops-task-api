import { useState } from 'react'
import { Trash2 } from 'lucide-react'

interface DeleteTaskModalProps {
  title: string
  onClose: () => void
  onConfirm: () => Promise<void>
}

function DeleteTaskModal({ title, onClose, onConfirm }: DeleteTaskModalProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    setDeleting(true)
    setError('')
    try {
      await onConfirm()
      onClose()
    } catch (err) {
      console.error('Erreur de suppression :', err)
      setError('Impossible de supprimer cette tâche. Réessayez.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget && !deleting) onClose() }}>
      <div className="modal delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
        <div className="modal-heading">
          <div><h2 id="delete-modal-title">Supprimer la tâche ?</h2><p>Cette action est définitive.</p></div>
          <button className="modal-close" onClick={onClose} disabled={deleting} aria-label="Fermer">×</button>
        </div>
        <p className="delete-modal-message">Voulez-vous vraiment supprimer <strong>{title}</strong> ?</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="cancel-button" onClick={onClose} disabled={deleting}>Annuler</button>
          <button type="button" className="danger-button" onClick={() => void handleConfirm()} disabled={deleting}>
            <Trash2 size={17} /> {deleting ? 'Suppression...' : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteTaskModal