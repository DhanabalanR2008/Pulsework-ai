import { GoogleGenAI } from '@google/genai'

const apiKey = process.env.GEMINI_API_KEY
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null

export const aiConfig = {
  ai,
  model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
}
