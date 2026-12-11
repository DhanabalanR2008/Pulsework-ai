import 'dotenv/config'
import { Pinecone } from '@pinecone-database/pinecone'

const indexName = process.env.PINECONE_INDEX_NAME || 'pulseworks-docs'
const dimension = Number(process.env.PINECONE_DIMENSIONS || 768)

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
})

async function createIndex() {
  try {
    await pc.indexes.create({
      name: indexName,
      schema: {
        fields: {
          _values: {
            type: 'dense_vector',
            dimension,
            metric: 'cosine',
          },
        },
      },
      deployment: {
        deploymentType: 'managed',
        cloud: 'aws',
        region: 'us-east-1',
      },
      waitUntilReady: true,
    })

    console.log(`Vector index "${indexName}" (${dimension} dim, cosine) created successfully!`)
  } catch (error) {
    console.error('Index creation failed:', error)
    process.exit(1)
  }
}

createIndex()
