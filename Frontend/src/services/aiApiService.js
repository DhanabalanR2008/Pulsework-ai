import axios from 'axios'
import { API_BASE_URL } from '@/config/api'

const aiClient = axios.create({
  baseURL: `${API_BASE_URL}/ai`,
  timeout: 25000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const aiApiService = {
  async generateSummary(prompt, meta = {}) {
    const res = await aiClient.post('/generate', { prompt, ...meta })
    return res.data
  },
  async askPrompt(prompt) {
    const res = await aiClient.post('/generate', { prompt, mode: 'chat' })
    return res.data
  },
  async askDocument(question, docName, docContent) {
    const res = await aiClient.post('/ask', { question, docName, docContent })
    return res.data
  },
}
