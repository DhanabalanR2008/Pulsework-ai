import axios from 'axios'
import { attachAuthInterceptor } from '@/lib/authToken'

const api = attachAuthInterceptor(
  axios.create({
    baseURL: 'http://localhost:5000/api',
  })
)

export default api
