import { PassThrough } from 'stream'
import { jest } from '@jest/globals'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'

const mockUploadStream = jest.fn((_options, callback) => {
  const stream = new PassThrough()
  stream.on('finish', () => {
    callback(null, {
      secure_url: 'https://res.cloudinary.com/demo/raw/upload/v1/pulseworks-ai/mock-file.md',
      public_id: 'pulseworks-ai/mock-file',
      resource_type: 'raw',
      format: 'md',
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

jest.unstable_mockModule('../config/pineconeConfig.js', () => ({
  getPineconeIndex: () => null,
  pineconeConfig: {
    indexName: 'pulseworks-docs',
    dimensions: 768,
  },
}))

const { app } = await import('../server.js')

let mongoServer

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()
  await mongoose.connect(uri, { dbName: 'pulseDB_test' })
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

describe('Auth, Admin User CRUD & Mocked Cloudinary Integration', () => {
  describe('Authentication Routes (/api/auth)', () => {
    test('POST /api/auth/register creates a user, hashes password, and returns JWT', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Alice Employee',
        email: 'alice@pulseworks.test',
        password: 'StrongPassword@123',
        role: 'employee',
      })

      expect(res.statusCode).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.token).toBeDefined()
      expect(res.body.user.email).toBe('alice@pulseworks.test')
      expect(res.body.user.role).toBe('employee')
      expect(res.body.user.password).toBeUndefined()
    })

    test('POST /api/auth/register rejects duplicate email with 409', async () => {
      await request(app).post('/api/auth/register').send({
        fullName: 'Alice Employee',
        email: 'dup@pulseworks.test',
        password: 'StrongPassword@123',
      })

      const dupRes = await request(app).post('/api/auth/register').send({
        fullName: 'Alice Two',
        email: 'dup@pulseworks.test',
        password: 'StrongPassword@123',
      })

      expect(dupRes.statusCode).toBe(409)
      expect(dupRes.body.success).toBe(false)
    })

    test('POST /api/auth/register rejects weak password with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Weak User',
        email: 'weak@pulseworks.test',
        password: '123',
      })

      expect(res.statusCode).toBe(400)
    })

    test('POST /api/auth/login succeeds with valid credentials and fails with wrong password', async () => {
      await request(app).post('/api/auth/register').send({
        fullName: 'Bob Tester',
        email: 'bob@pulseworks.test',
        password: 'ValidPassword@123',
      })

      const badLogin = await request(app).post('/api/auth/login').send({
        email: 'bob@pulseworks.test',
        password: 'WrongPassword@123',
      })
      expect(badLogin.statusCode).toBe(401)

      const goodLogin = await request(app).post('/api/auth/login').send({
        email: 'bob@pulseworks.test',
        password: 'ValidPassword@123',
      })
      expect(goodLogin.statusCode).toBe(200)
      expect(goodLogin.body.success).toBe(true)
      expect(goodLogin.body.token).toBeDefined()
    })

    test('GET /api/auth/me and POST /api/auth/logout work with valid JWT', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        fullName: 'Carol User',
        email: 'carol@pulseworks.test',
        password: 'ValidPassword@123',
      })
      const token = reg.body.token

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
      expect(meRes.statusCode).toBe(200)
      expect(meRes.body.user.email).toBe('carol@pulseworks.test')

      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .send({ device: 'Jest Test Runner', location: 'UTC' })
      expect(logoutRes.statusCode).toBe(200)
      expect(logoutRes.body.success).toBe(true)
    })
  })

  describe('Admin User CRUD & Authorization (/api/users)', () => {
    let adminToken
    let employeeToken

    beforeEach(async () => {
      const adminReg = await request(app).post('/api/auth/register').send({
        fullName: 'Admin User',
        email: 'admin@pulseworks.test',
        password: 'AdminPassword@123',
        role: 'admin',
      })
      adminToken = adminReg.body.token

      const empReg = await request(app).post('/api/auth/register').send({
        fullName: 'Employee User',
        email: 'emp@pulseworks.test',
        password: 'EmpPassword@123',
        role: 'employee',
      })
      employeeToken = empReg.body.token
    })

    test('Admin can create, read, update, and delete a user', async () => {
      // Create
      const createRes = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          fullName: 'Managed Member',
          email: 'managed@pulseworks.test',
          password: 'MemberPassword@123',
          role: 'employee',
          title: 'QA Engineer',
        })
      expect(createRes.statusCode).toBe(201)
      expect(createRes.body.email).toBe('managed@pulseworks.test')
      const userId = createRes.body._id

      // Duplicate email rejected with 409
      const dupRes = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          fullName: 'Duplicate Member',
          email: 'managed@pulseworks.test',
          password: 'MemberPassword@123',
        })
      expect(dupRes.statusCode).toBe(409)

      // Read all & by ID
      const listRes = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(listRes.statusCode).toBe(200)
      expect(listRes.body.length).toBeGreaterThanOrEqual(3)

      const getRes = await request(app)
        .get(`/api/users/${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(getRes.statusCode).toBe(200)
      expect(getRes.body.fullName).toBe('Managed Member')

      // Update
      const updateRes = await request(app)
        .put(`/api/users/${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Senior QA Engineer' })
      expect(updateRes.statusCode).toBe(200)
      expect(updateRes.body.title).toBe('Senior QA Engineer')

      // Delete
      const delRes = await request(app)
        .delete(`/api/users/${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(delRes.statusCode).toBe(200)
      expect(delRes.body.deleted).toBe(true)
    })

    test('Employee cannot create, update, or delete users (403 Forbidden)', async () => {
      const createRes = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          fullName: 'Unauthorized User',
          email: 'unauth@pulseworks.test',
          password: 'Password@123',
        })
      expect(createRes.statusCode).toBe(403)

      const updateRes = await request(app)
        .put('/api/users/65f000000000000000000001')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({ title: 'Hacked' })
      expect(updateRes.statusCode).toBe(403)

      const deleteRes = await request(app)
        .delete('/api/users/65f000000000000000000001')
        .set('Authorization', `Bearer ${employeeToken}`)
      expect(deleteRes.statusCode).toBe(403)
    })

    test('GET /api/users/:id returns 400 for invalid ObjectId and 404 for missing user', async () => {
      const invalidRes = await request(app)
        .get('/api/users/not-a-valid-id')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(invalidRes.statusCode).toBe(400)

      const missingRes = await request(app)
        .get('/api/users/65f000000000000000000099')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(missingRes.statusCode).toBe(404)
    })
  })

  describe('File Upload & Delete with Mocked Cloudinary (/api/files)', () => {
    test('Uploads and deletes a markdown file using mocked Cloudinary', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        fullName: 'File Tester',
        email: 'files@pulseworks.test',
        password: 'ValidPassword@123',
      })
      const token = reg.body.token

      const uploadRes = await request(app)
        .post('/api/files')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', Buffer.from('# Test Spec\nHello Jest'), 'spec.md')

      expect(uploadRes.statusCode).toBe(201)
      expect(uploadRes.body.name).toBe('spec.md')
      expect(uploadRes.body.publicId).toBe('pulseworks-ai/mock-file')
      expect(mockUploadStream).toHaveBeenCalledTimes(1)

      const deleteRes = await request(app)
        .delete(`/api/files/${uploadRes.body._id}`)
        .set('Authorization', `Bearer ${token}`)

      expect(deleteRes.statusCode).toBe(200)
      expect(mockDestroy).toHaveBeenCalledWith('pulseworks-ai/mock-file', {
        resource_type: 'raw',
      })
    })
  })
})
