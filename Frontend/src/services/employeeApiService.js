import axios from 'axios'
import { attachAuthInterceptor } from '@/lib/authToken'

const apiBaseUrl = import.meta.env.VITE_API_URL || '/api'

const employeeClient = attachAuthInterceptor(
  axios.create({
    baseURL: apiBaseUrl,
    timeout: 8000,
    headers: {
      'Content-Type': 'application/json',
    },
  })
)

export const employeeApiService = {
  async getAll() {
    const res = await employeeClient.get('/employees')
    return res.data
  },
  async getById(id) {
    const res = await employeeClient.get(`/employees/${id}`)
    return res.data
  },
  async create(payload) {
    const res = await employeeClient.post('/employees', payload)
    return res.data
  },
  async update(id, payload) {
    const res = await employeeClient.put(`/employees/${id}`, payload)
    return res.data
  },
  async remove(id) {
    const res = await employeeClient.delete(`/employees/${id}`)
    return res.data
  },
}
