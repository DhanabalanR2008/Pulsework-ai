import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { attachAuthInterceptor } from '@/lib/authToken'

const fileClient = attachAuthInterceptor(
  axios.create({
    baseURL: `${API_BASE_URL}/files`,
    timeout: 30000,
  })
)

export const fileApiService = {
  async getAll() {
    const res = await fileClient.get('/')
    return res.data
  },
  async upload(file, uploadedBy, role) {
    const formData = new FormData()
    formData.append('file', file)
    if (uploadedBy) formData.append('uploadedBy', uploadedBy)
    if (role) formData.append('role', role)

    const res = await fileClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return res.data
  },
  async remove(id) {
    const res = await fileClient.delete(`/${id}`)
    return res.data
  },
}
