import axios from 'axios'

const authClient = axios.create({
  baseURL: '/api/auth',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const authApiService = {
  async register(data) {
    const res = await authClient.post('/register', data)
    return res.data
  },
  async login(email, password) {
    const res = await authClient.post('/login', { email, password })
    return res.data
  },
  async getUsers() {
    const res = await authClient.get('/users')
    return res.data
  },
}
