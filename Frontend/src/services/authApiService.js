import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { attachAuthInterceptor } from '@/lib/authToken'

const authClient = attachAuthInterceptor(
  axios.create({
    baseURL: `${API_BASE_URL}/auth`,
    timeout: 8000,
    headers: {
      'Content-Type': 'application/json',
    },
  })
)

function getTimezoneHeader() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  } catch {
    return ''
  }
}

export const authApiService = {
  async register(data) {
    const res = await authClient.post('/register', data, {
      headers: { 'x-timezone': getTimezoneHeader() },
    })
    return res.data
  },
  async login(email, password) {
    const res = await authClient.post(
      '/login',
      { email, password },
      { headers: { 'x-timezone': getTimezoneHeader() } }
    )
    return res.data
  },
  async logout(meta = {}) {
    const res = await authClient.post('/logout', meta, {
      headers: { 'x-timezone': getTimezoneHeader() },
    })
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
