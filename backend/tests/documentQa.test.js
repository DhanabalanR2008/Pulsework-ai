import { PassThrough } from 'stream'
import { jest } from '@jest/globals'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'

const mockUploadStream = jest.fn((_options, callback) => {
  const stream = new PassThrough()
  stream.on('finish', () => {
    callback(null, {
      secure_url: 'https://res.cloudinary.com/demo/raw/upload/v1/pulseworks-ai/tenant-doc.txt',
      public_id: 'pulseworks-ai/tenant-doc',
      resource_type: 'raw',
      format: 'txt',
    })
  })
  return stream
})

const mockDestroy = jest.fn(async () => ({ result: 'ok' }))

jest.unstable_mockModule('../config/cloundinaryConfig.js', () => ({
  default: {
    uploader: {
      upload_stream: mockUploadStream,
      destroy: mockDestroy,
    },
  },
}))

const mockUpsert = jest.fn(async () => ({}))
const mockQuery = jest.fn(async ({ filter }) => {
  if (filter?.tenantId?.$eq === 'Tenant Alpha') {
    return {
      matches: [
        {
          id: 'doc1_chunk_0',
          score: 0.94,
          metadata: {
            documentId: 'doc1',
            tenantId: 'Tenant Alpha',
            filename: 'alpha-policy.txt',
            chunkIndex: 0,
            text: 'Alpha policy requires MFA for all admins.',
          },
        },
      ],
    }
  }
  return { matches: [] }
})
const mockDeleteMany = jest.fn(async () => ({}))

jest.unstable_mockModule('../config/pineconeConfig.js', () => ({
  getPineconeIndex: () => ({
    upsert: mockUpsert,
    query: mockQuery,
    deleteMany: mockDeleteMany,
  }),
  pineconeConfig: {
    indexName: 'pulseworks-docs',
    dimensions: 768,
  },
}))

const mockEmbedContent = jest.fn(async () => ({
  embeddings: [{ values: Array(768).fill(0.01) }],
}))
const mockGenerateContent = jest.fn(async () => ({
  text: 'According to alpha-policy.txt, MFA is required for all admins.',
}))

jest.unstable_mockModule('../config/aiConfig.js', () => ({
  aiConfig: {
    model: 'gemini-3.5-flash-lite',
    ai: {
      models: {
        embedContent: mockEmbedContent,
        generateContent: mockGenerateContent,
      },
    },
  },
}))

const { app } = await import('../server.js')
const { chunkText } = await import('../services/textChunkService.js')

let mongoServer

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  await mongoose.connect(mongoServer.getUri(), { dbName: 'pulseDB_rag_test' })
}, 600000)

afterAll(async () => {
  await mongoose.disconnect()
  if (mongoServer) {
    await mongoServer.stop()
  }
})

beforeEach(async () => {
  const collections = mongoose.connection.collections
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({})
  }
  jest.clearAllMocks()
})

describe('Task 20: Pinecone RAG Document Q&A & Tenant Filtering', () => {
  test('chunkText splits long text into overlapping chunks', () => {
    const sample = 'A'.repeat(1500)
    const chunks = chunkText(sample, { chunkSize: 800, overlap: 150 })
    expect(chunks.length).toBe(3)
    expect(chunks[0].length).toBe(800)
  })

  test('Upload, query, and delete enforce strict tenant isolation', async () => {
    const regAlpha = await request(app).post('/api/auth/register').send({
      fullName: 'Alpha User',
      email: 'alpha@tenant-a.test',
      password: 'Password@123',
      organization: 'Tenant Alpha',
    })
    const alphaToken = regAlpha.body.token

    const regBeta = await request(app).post('/api/auth/register').send({
      fullName: 'Beta User',
      email: 'beta@tenant-b.test',
      password: 'Password@123',
      organization: 'Tenant Beta',
    })
    const betaToken = regBeta.body.token

    // Upload document as Tenant Alpha
    const uploadRes = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${alphaToken}`)
      .attach('file', Buffer.from('Alpha policy requires MFA for all admins.'), 'alpha-policy.txt')

    expect(uploadRes.statusCode).toBe(201)
    expect(uploadRes.body.tenantId).toBe('Tenant Alpha')
    expect(uploadRes.body.vectorIndexed).toBe(true)
    expect(uploadRes.body.chunkCount).toBe(1)
    expect(mockUpsert).toHaveBeenCalledTimes(1)

    const docId = uploadRes.body._id

    // Tenant Alpha sees the document; Tenant Beta does NOT
    const alphaFiles = await request(app)
      .get('/api/files')
      .set('Authorization', `Bearer ${alphaToken}`)
    expect(alphaFiles.statusCode).toBe(200)
    expect(alphaFiles.body.length).toBe(1)

    const betaFiles = await request(app)
      .get('/api/files')
      .set('Authorization', `Bearer ${betaToken}`)
    expect(betaFiles.statusCode).toBe(200)
    expect(betaFiles.body.length).toBe(0)

    // Tenant Alpha asks question -> Pinecone filtered by Tenant Alpha
    const qaAlpha = await request(app)
      .post('/api/document-qa/ask')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ question: 'What does alpha policy require?' })

    expect(qaAlpha.statusCode).toBe(200)
    expect(qaAlpha.body.success).toBe(true)
    expect(qaAlpha.body.answer).toMatch(/MFA/i)
    expect(mockQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: { tenantId: { $eq: 'Tenant Alpha' } },
      })
    )

    // Tenant Beta cannot query Tenant Alpha's documentId (403)
    const qaBetaCross = await request(app)
      .post('/api/document-qa/ask')
      .set('Authorization', `Bearer ${betaToken}`)
      .send({ question: 'Read alpha secret?', documentId: docId })
    expect(qaBetaCross.statusCode).toBe(403)

    // Tenant Beta cannot delete Tenant Alpha's file (403)
    const delBeta = await request(app)
      .delete(`/api/files/${docId}`)
      .set('Authorization', `Bearer ${betaToken}`)
    expect(delBeta.statusCode).toBe(403)

    // Tenant Alpha deletes its own file and clears Pinecone vectors
    const delAlpha = await request(app)
      .delete(`/api/files/${docId}`)
      .set('Authorization', `Bearer ${alphaToken}`)
    expect(delAlpha.statusCode).toBe(200)
    expect(mockDeleteMany).toHaveBeenCalledTimes(1)
  })
})
