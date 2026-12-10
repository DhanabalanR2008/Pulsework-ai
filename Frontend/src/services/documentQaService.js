import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { attachAuthInterceptor } from '@/lib/authToken'

const documentQaClient = attachAuthInterceptor(
  axios.create({
    baseURL: `${API_BASE_URL}/document-qa`,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  })
)

export const documentQaService = {
  async askQuestion({ question, documentId }) {
    const res = await documentQaClient.post('/ask', {
      question,
      ...(documentId ? { documentId } : {}),
    })
    return res.data
  },
}
