import axios from 'axios'
import { attachAuthInterceptor } from '@/lib/authToken'

const authClient = attachAuthInterceptor(
  axios.create({
    baseURL: '/api/auth',
    timeout: 8000,
    headers: {
      'Content-Type': 'application/json',
    },
  })
)

export const authApiService = {
  async register(data) {
    const res = await authClient.post('/register', data)
    return res.data
  },
  async login(email, password) {
    const res = await authClient.post('/login', { email, password })
    return res.data
  },
  async getMe() {
    const res = await authClient.get('/me')
    return res.data
  },
  async updateMe(data) {
    const res = await authClient.put('/me', data)
    return res.data
  },
  async changePassword(data) {
    const res = await authClient.put('/password', data)
    return res.data
  },
  async getUsers() {
    const res = await authClient.get('/users')
    return res.data
  },
}
