import { aiConfig } from '../config/aiConfig.js'
import { pineconeConfig } from '../config/pineconeConfig.js'
import { retryAIRequest } from '../utils/retryAIRequest.js'

const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001'

export async function generateEmbedding(text) {
  if (!aiConfig.ai) {
    throw new Error('GEMINI_API_KEY is not configured.')
  }

  const response = await retryAIRequest(() =>
    aiConfig.ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: text,
      config: {
        outputDimensionality: pineconeConfig.dimensions,
      },
    })
  )

  const values =
    response?.embeddings?.[0]?.values ||
    response?.embedding?.values ||
    []

  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Failed to generate embedding vector.')
  }
  return values
}

export async function generateEmbeddings(chunks) {
  const embeddings = []
  for (const chunk of chunks) {
    embeddings.push(await generateEmbedding(chunk))
  }
  return embeddings
}
