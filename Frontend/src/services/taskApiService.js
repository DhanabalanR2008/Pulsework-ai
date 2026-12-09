import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { attachAuthInterceptor } from '@/lib/authToken'

const backendClient = attachAuthInterceptor(
  axios.create({
    baseURL: API_BASE_URL,
    timeout: 8000,
    headers: {
      'Content-Type': 'application/json',
    },
  })
)

export const taskApiService = {
  async checkHealth() {
    const res = await backendClient.get('/health')
    return res.data
  },
  async getTasks() {
    const res = await backendClient.get('/tasks')
    return res.data
  },
  async createTask(task) {
    const res = await backendClient.post('/tasks', task)
    return res.data
  },
  async createManyTasks(tasks) {
    const res = await backendClient.post('/tasks/bulk', tasks)
    return res.data
  },
  async updateTask(id, updates) {
    const res = await backendClient.put(`/tasks/${id}`, updates)
    return res.data
  },
  async deleteTask(id) {
    const res = await backendClient.delete(`/tasks/${id}`)
    return res.data
  },
}
