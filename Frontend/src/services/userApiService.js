import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { attachAuthInterceptor } from '@/lib/authToken'

const userClient = attachAuthInterceptor(
  axios.create({
    baseURL: `${API_BASE_URL}/users`,
    timeout: 8000,
    headers: {
      'Content-Type': 'application/json',
    },
  })
)

export const userApiService = {
  async getAll() {
    const res = await userClient.get('/')
    return res.data
  },
  async getById(id) {
    const res = await userClient.get(`/${id}`)
    return res.data
  },
  async create(payload) {
    const res = await userClient.post('/', payload)
    return res.data
  },
  async update(id, payload) {
    const res = await userClient.put(`/${id}`, payload)
    return res.data
  },
  async remove(id) {
    const res = await userClient.delete(`/${id}`)
    return res.data
  },
}
