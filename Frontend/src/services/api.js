import axios from 'axios'

// Configured Axios instance for Mock REST API communication
export const api = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request interceptor to attach tracking metadata
api.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: new Date().getTime() }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor to calculate latency & handle responses
api.interceptors.response.use(
  (response) => {
    if (response.config?.metadata) {
      response.duration = new Date().getTime() - response.config.metadata.startTime
    }
    return response
  },
  (error) => {
    if (error.config?.metadata) {
      error.duration = new Date().getTime() - error.config.metadata.startTime
    }
    return Promise.reject(error)
  }
)

export default api
