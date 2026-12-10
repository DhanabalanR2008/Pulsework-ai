import { Pinecone } from '@pinecone-database/pinecone'

const apiKey = process.env.PINECONE_API_KEY
const indexName = process.env.PINECONE_INDEX_NAME || 'pulseworks-docs'

const pinecone = apiKey ? new Pinecone({ apiKey }) : null

export function getPineconeIndex() {
  if (!pinecone) return null
  return pinecone.index(indexName)
}

export const pineconeConfig = {
  pinecone,
  indexName,
  dimensions: Number(process.env.PINECONE_DIMENSIONS || 768),
}
