import { api } from './api'

export const mockApiService = {
  // GET mock tasks from /todos
  async fetchMockTasks(limit = 8) {
    try {
      const response = await api.get(`/todos?_limit=${limit}`)
      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        duration: response.duration || 120,
        endpoint: `/todos?_limit=${limit}`,
      }
    } catch (error) {
      throw {
        message: error.message || 'Failed to fetch mock tasks',
        status: error.response?.status || 500,
        statusText: error.response?.statusText || 'Internal Error',
        duration: error.duration || 0,
        endpoint: `/todos?_limit=${limit}`,
      }
    }
  },

  // GET mock users from /users
  async fetchMockUsers() {
    try {
      const response = await api.get('/users')
      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        duration: response.duration || 110,
        endpoint: '/users',
      }
    } catch (error) {
      throw {
        message: error.message || 'Failed to fetch mock users',
        status: error.response?.status || 500,
        statusText: error.response?.statusText || 'Internal Error',
        duration: error.duration || 0,
        endpoint: '/users',
      }
    }
  },

  // GET mock discussions/comments from /comments
  async fetchMockComments(limit = 6) {
    try {
      const response = await api.get(`/comments?_limit=${limit}`)
      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        duration: response.duration || 135,
        endpoint: `/comments?_limit=${limit}`,
      }
    } catch (error) {
      throw {
        message: error.message || 'Failed to fetch mock comments',
        status: error.response?.status || 500,
        statusText: error.response?.statusText || 'Internal Error',
        duration: error.duration || 0,
        endpoint: `/comments?_limit=${limit}`,
      }
    }
  },

  // POST create mock task to /todos
  async createMockTask(payload) {
    try {
      const response = await api.post('/todos', payload)
      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        duration: response.duration || 150,
        endpoint: '/todos (POST)',
      }
    } catch (error) {
      throw {
        message: error.message || 'Failed to create mock task',
        status: error.response?.status || 500,
        statusText: error.response?.statusText || 'Network Error',
        duration: error.duration || 0,
        endpoint: '/todos (POST)',
      }
    }
  },

  // GET trigger error endpoint (for testing error handling)
  async triggerErrorEndpoint() {
    try {
      const response = await api.get('/nonexistent-mock-endpoint-404')
      return response
    } catch (error) {
      throw {
        message: error.response?.status === 404
          ? 'HTTP 404: The requested mock resource was not found on the server.'
          : error.message || 'Simulated API communication failure.',
        status: error.response?.status || 404,
        statusText: error.response?.statusText || 'Not Found',
        duration: error.duration || 95,
        endpoint: '/nonexistent-mock-endpoint-404',
      }
    }
  },
}

export default mockApiService
