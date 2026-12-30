
import axios from 'axios'

export interface Task {
    id: number
    title: string
    description: string
    completed: boolean
}

export type CreateTaskRequest = {
    title: string
    description: string
    completed: boolean
}

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
})

// Récupérer toutes les tâches
export const getTasks = async (): Promise<Task[]> => {
    const response = await api.get<Task[]>('/tasks')
    return response.data
}

// Récupérer une tâche par son ID
export const getTaskById = async (id: number): Promise<Task> => {
    const response = await api.get<Task>(`/tasks/${id}`)
    return response.data
}

// Ajouter une tâche
export const createTask = async (
    task: CreateTaskRequest,
): Promise<Task> => {
    const response = await api.post<Task>('/tasks', task)
    return response.data
}

// Modifier une tâche
export const updateTask = async (
    id: number,
    task: CreateTaskRequest,
): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}`, task)
    return response.data
}

// Supprimer une tâche
export const deleteTask = async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`)
}
