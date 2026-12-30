import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  createTask as createTaskApi,
  deleteTask as deleteTaskApi,
  getTasks,
  updateTask as updateTaskApi,
  type CreateTaskRequest,
  type Task,
} from '../services/taskService'

type TasksContextValue = {
  tasks: Task[]
  loading: boolean
  error: string
  refreshTasks: () => Promise<void>
  addTask: (task: CreateTaskRequest) => Promise<Task>
  updateTask: (id: number, task: CreateTaskRequest) => Promise<Task>
  removeTask: (id: number) => Promise<void>
}

const TasksContext = createContext<TasksContextValue | undefined>(undefined)

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshTasks = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getTasks()
      setTasks(data)
    } catch (err) {
      console.error('Erreur de chargement des tâches :', err)
      setError('Impossible de charger les tâches. Vérifiez que le backend Spring Boot est démarré.')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshTasks().catch(() => undefined)
  }, [refreshTasks])

  const addTask = useCallback(async (task: CreateTaskRequest) => {
    const created = await createTaskApi(task)
    setTasks(current => [created, ...current])
    setError('')
    return created
  }, [])

  const updateTask = useCallback(async (id: number, task: CreateTaskRequest) => {
    const updated = await updateTaskApi(id, task)
    setTasks(current => current.map(item => item.id === id ? updated : item))
    setError('')
    return updated
  }, [])

  const removeTask = useCallback(async (id: number) => {
    await deleteTaskApi(id)
    setTasks(current => current.filter(item => item.id !== id))
    setError('')
  }, [])

  const value = useMemo(() => ({ tasks, loading, error, refreshTasks, addTask, updateTask, removeTask }), [tasks, loading, error, refreshTasks, addTask, updateTask, removeTask])

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export function useTasks() {
  const context = useContext(TasksContext)
  if (!context) throw new Error('useTasks doit être utilisé à l’intérieur de TasksProvider.')
  return context
}
