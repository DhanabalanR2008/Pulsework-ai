import axios from 'axios'
import { attachAuthInterceptor } from '@/lib/authToken'

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

export const API_BASE_URL = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api'

export const SOCKET_BASE_URL = rawApiUrl
  ? rawApiUrl.replace(/\/api$/, '')
  : 'http://localhost:5000'

const api = attachAuthInterceptor(
  axios.create({
    baseURL: API_BASE_URL,
  })
)

export default api
