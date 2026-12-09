import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { attachAuthInterceptor } from '@/lib/authToken'

const employeeClient = attachAuthInterceptor(
  axios.create({
    baseURL: API_BASE_URL,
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
