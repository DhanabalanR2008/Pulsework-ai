import { getPineconeIndex } from '../config/pineconeConfig.js'
import { generateEmbedding, generateEmbeddings } from './embeddingService.js'

export async function storeChunks({ documentId, tenantId, filename, uploaderId, chunks }) {
  const index = getPineconeIndex()
  if (!index || !Array.isArray(chunks) || chunks.length === 0) {
    return { indexed: false, chunkCount: 0 }
  }

  const embeddings = await generateEmbeddings(chunks)
  const records = chunks.map((chunk, i) => ({
    id: `${documentId}_chunk_${i}`,
    values: embeddings[i],
    metadata: {
      documentId: String(documentId),
      tenantId: String(tenantId),
      filename: String(filename),
      uploaderId: String(uploaderId || ''),
      chunkIndex: i,
      text: chunk,
    },
  }))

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
