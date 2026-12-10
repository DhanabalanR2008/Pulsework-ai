import { aiConfig } from '../config/aiConfig.js'
import { getPineconeIndex, pineconeConfig } from '../config/pineconeConfig.js'
import { retryAIRequest } from './retryAIRequest.js'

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

export async function indexDocumentInPinecone({
  documentId,
  tenantId,
  filename,
  uploaderId,
  chunks,
}) {
  const index = getPineconeIndex()
  if (!index || !aiConfig.ai || !Array.isArray(chunks) || chunks.length === 0) {
    return { indexed: false, chunkCount: 0 }
  }

  const records = []
  for (let i = 0; i < chunks.length; i++) {
    const values = await generateEmbedding(chunks[i])
    records.push({
      id: `${documentId}_chunk_${i}`,
      values,
      metadata: {
        documentId: String(documentId),
        tenantId: String(tenantId),
        filename: String(filename),
        uploaderId: String(uploaderId || ''),
        chunkIndex: i,
        text: chunks[i],
      },
    })
  }

  await index.upsert({ records })
  return { indexed: true, chunkCount: records.length }
}

export async function searchTenantChunks({ question, tenantId, documentId, topK = 5 }) {
  const index = getPineconeIndex()
  if (!index) {
    throw new Error('PINECONE_API_KEY is not configured.')
  }

  const queryVector = await generateEmbedding(question)
  const filter = {
    tenantId: { $eq: String(tenantId) },
    ...(documentId ? { documentId: { $eq: String(documentId) } } : {}),
  }

  const result = await index.query({
    vector: queryVector,
    topK,
    includeMetadata: true,
    filter,
  })

  return (result?.matches || []).map((match) => ({
    id: match.id,
    score: match.score || 0,
    documentId: match.metadata?.documentId || '',
    filename: match.metadata?.filename || 'Document',
    chunkIndex: match.metadata?.chunkIndex ?? 0,
    text: match.metadata?.text || '',
  }))
}

export async function deleteDocumentFromPinecone({ documentId, chunkCount = 0 }) {
  const index = getPineconeIndex()
  if (!index || !documentId) return

  if (chunkCount > 0) {
    const ids = Array.from({ length: chunkCount }, (_, i) => `${documentId}_chunk_${i}`)
    await index.deleteMany({ ids }).catch(() => {})
    return
  }

  await index.deleteMany({ filter: { documentId: { $eq: String(documentId) } } }).catch(() => {})
}
