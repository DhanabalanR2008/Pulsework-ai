import jwt from 'jsonwebtoken'
import request from 'supertest'
import { app } from '../server.js'
import { generateToken } from '../utils/generateToken.js'

describe('PulseWorks Backend API', () => {
  describe('Health & Routing', () => {
    test('GET /api/health returns 200 and service metadata', async () => {
      const res = await request(app).get('/api/health')

      expect(res.statusCode).toBe(200)
      expect(res.body.status).toBe('ok')
      expect(res.body.service).toBe('pulseworks-backend')
      expect(res.body.mongodb).toBeDefined()
    })

    test('GET /api/unknown-route returns 404', async () => {
      const res = await request(app).get('/api/unknown-route')

      expect(res.statusCode).toBe(404)
      expect(res.body.success).toBe(false)
    })

    test('POST /api/unknown-route returns 404', async () => {
      const res = await request(app).post('/api/unknown-route').send({})

      expect(res.statusCode).toBe(404)
      expect(res.body.success).toBe(false)
    })
  })

  describe('Authentication & JWT Guards', () => {
    test('GET /api/tasks without token returns 401', async () => {
      const res = await request(app).get('/api/tasks')
      expect(res.statusCode).toBe(401)
    })

    test('GET /api/users without token returns 401', async () => {
      const res = await request(app).get('/api/users')
      expect(res.statusCode).toBe(401)
    })

    test('GET /api/employees without token returns 401', async () => {
      const res = await request(app).get('/api/employees')
      expect(res.statusCode).toBe(401)
    })

    test('GET /api/files without token returns 401', async () => {
      const res = await request(app).get('/api/files')
      expect(res.statusCode).toBe(401)
    })

    test('GET /api/audit-logs without token returns 401', async () => {
      const res = await request(app).get('/api/audit-logs')
      expect(res.statusCode).toBe(401)
    })

    test('GET /api/auth/me without token returns 401', async () => {
      const res = await request(app).get('/api/auth/me')
      expect(res.statusCode).toBe(401)
    })

    test('POST /api/auth/logout without token returns 401', async () => {
      const res = await request(app).post('/api/auth/logout')
      expect(res.statusCode).toBe(401)
    })

    test('GET /api/tasks with invalid Bearer token returns 401', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'Bearer invalid.jwt.token')

      expect(res.statusCode).toBe(401)
      expect(res.body.message).toMatch(/Invalid or expired JWT token/i)
    })

    test('GET /api/tasks with expired JWT token returns 401', async () => {
      const secret = process.env.JWT_SECRET || 'pulseworks_dev_fallback_secret'
      const expiredToken = jwt.sign({ id: '65f000000000000000000001', role: 'employee' }, secret, {
        expiresIn: '-1s',
        issuer: 'pulseworks-api',
        audience: 'pulseworks-client',
      })

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${expiredToken}`)

      expect(res.statusCode).toBe(401)
    })

    test('generateToken signs a valid JWT with expected issuer and audience', () => {
      const token = generateToken('65f000000000000000000001', 'admin')
      const secret = process.env.JWT_SECRET || 'pulseworks_dev_fallback_secret'
      const decoded = jwt.verify(token, secret, {
        issuer: 'pulseworks-api',
        audience: 'pulseworks-client',
      })

      expect(decoded.id).toBe('65f000000000000000000001')
      expect(decoded.role).toBe('admin')
    })
  })

  describe('Input Validation', () => {
    test('POST /api/auth/login with empty body returns 400', async () => {
      const res = await request(app).post('/api/auth/login').send({})
      expect(res.statusCode).toBe(400)
    })

    test('POST /api/auth/login with invalid email returns 400', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-an-email', password: 'Password@123' })

      expect(res.statusCode).toBe(400)
    })

    test('POST /api/auth/register with missing fields returns 400', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 'test@example.com' })
      expect(res.statusCode).toBe(400)
    })

    test('POST /api/ai/generate without prompt returns 400', async () => {
      const res = await request(app).post('/api/ai/generate').send({})
      expect(res.statusCode).toBe(400)
    })

    test('POST /api/ai/ask without question returns 400', async () => {
      const res = await request(app).post('/api/ai/ask').send({ docName: 'spec.md' })
      expect(res.statusCode).toBe(400)
    })
  })

  describe('Security Headers & CORS', () => {
    test('includes Helmet security headers on responses', async () => {
      const res = await request(app).get('/api/health')

      expect(res.headers['x-content-type-options']).toBe('nosniff')
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN')
    })

    test('blocks unauthorized Origin with 403', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'https://evil-unauthorized-site.example')

      expect(res.statusCode).toBe(403)
      expect(res.body.message).toMatch(/CORS policy blocked/i)
    })
  })
})
