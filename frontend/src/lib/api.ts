import axios, { AxiosInstance } from 'axios'
import { getToken, clearAuth } from './auth'

export interface Category {
  id: number
  name: string
  color: string
}

export interface Subtask {
  id: number
  title: string
  isCompleted: boolean
  createdAt: string
}

export interface Task {
  id: number
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  reminderTime?: string
  isCompleted: boolean
  completedAt?: string
  subtasks: Subtask[]
  categories: Category[]
  createdAt: string
  updatedAt: string
}

// Payload types match the backend DTOs (categoryIds, not categories)
export interface CreateTaskPayload {
  title: string
  description?: string
  priority?: 'low' | 'medium' | 'high'
  dueDate?: string
  reminderTime?: string
  categoryIds?: number[]
}

export interface UpdateTaskPayload {
  title?: string
  description?: string
  priority?: 'low' | 'medium' | 'high'
  dueDate?: string
  reminderTime?: string
  categoryIds?: number[]
  isCompleted?: boolean
}

export interface UserSettings {
  id: number
  darkTheme: boolean
  accentColor: string
  notificationsEnabled: boolean
  reminderSound: boolean
  name: string | null
  email: string | null
}

export interface LoginResponse {
  access_token: string
  user: {
    name: string
    email: string
  }
}

let apiInstance: AxiosInstance | null = null

const getApiInstance = (): AxiosInstance => {
  if (apiInstance) return apiInstance

  apiInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  })

  apiInstance.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  apiInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        clearAuth()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
      }
      return Promise.reject(error)
    }
  )

  return apiInstance
}

export const login = async (username: string, password: string): Promise<LoginResponse> => {
  const api = getApiInstance()
  const response = await api.post<LoginResponse>('/auth/login', { username, password })
  return response.data
}

export const getTasks = async (): Promise<Task[]> => {
  const api = getApiInstance()
  const response = await api.get<Task[]>('/tasks')
  return response.data
}

// Uses CreateTaskPayload so categoryIds matches the backend DTO
export const createTask = async (data: CreateTaskPayload): Promise<Task> => {
  const api = getApiInstance()
  const response = await api.post<Task>('/tasks', data)
  return response.data
}

export const getTask = async (id: number): Promise<Task> => {
  const api = getApiInstance()
  const response = await api.get<Task>(`/tasks/${id}`)
  return response.data
}

// Uses UpdateTaskPayload so categoryIds matches the backend DTO
export const updateTask = async (id: number, data: UpdateTaskPayload): Promise<Task> => {
  const api = getApiInstance()
  const response = await api.put<Task>(`/tasks/${id}`, data)
  return response.data
}

export const getOverdueTasks = async (): Promise<Task[]> => {
  const api = getApiInstance()
  const response = await api.get<Task[]>('/tasks/overdue')
  return response.data
}

export const deleteTask = async (id: number): Promise<void> => {
  const api = getApiInstance()
  await api.delete(`/tasks/${id}`)
}

// Fixed: was POST /toggle-complete, should be PATCH /complete
export const toggleTaskComplete = async (id: number): Promise<Task> => {
  const api = getApiInstance()
  const response = await api.patch<Task>(`/tasks/${id}/complete`)
  return response.data
}

export const createSubtask = async (taskId: number, title: string): Promise<Subtask> => {
  const api = getApiInstance()
  const response = await api.post<Subtask>(`/tasks/${taskId}/subtasks`, { title })
  return response.data
}

// Fixed: was PUT, backend uses PATCH
export const updateSubtask = async (
  id: number,
  data: Partial<Subtask>
): Promise<Subtask> => {
  const api = getApiInstance()
  const response = await api.patch<Subtask>(`/subtasks/${id}`, data)
  return response.data
}

export const deleteSubtask = async (id: number): Promise<void> => {
  const api = getApiInstance()
  await api.delete(`/subtasks/${id}`)
}

export const getCategories = async (): Promise<Category[]> => {
  const api = getApiInstance()
  const response = await api.get<Category[]>('/categories')
  return response.data
}

export const createCategory = async (data: Partial<Category>): Promise<Category> => {
  const api = getApiInstance()
  const response = await api.post<Category>('/categories', data)
  return response.data
}

export const deleteCategory = async (id: number): Promise<void> => {
  const api = getApiInstance()
  await api.delete(`/categories/${id}`)
}

export const getSettings = async (): Promise<UserSettings> => {
  const api = getApiInstance()
  const response = await api.get<UserSettings>('/settings')
  return response.data
}

export const updateSettings = async (data: Partial<UserSettings>): Promise<UserSettings> => {
  const api = getApiInstance()
  const response = await api.put<UserSettings>('/settings', data)
  return response.data
}

export interface UserProfile {
  id: number
  name: string
  email: string
}

export const getProfile = async (): Promise<UserProfile | null> => {
  const api = getApiInstance()
  const response = await api.get<UserProfile>('/profile')
  return response.data
}

export const updateProfile = async (data: { name?: string; email?: string }): Promise<UserProfile> => {
  const api = getApiInstance()
  const response = await api.put<UserProfile>('/profile', data)
  return response.data
}
