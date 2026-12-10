import 'dotenv/config'
import http from 'http'
import express from 'express'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import { helmetMiddleware } from './config/helmetConfig.js'
import { corsMiddleware } from './config/corsConfig.js'
import { connectDB } from './config/db.js'
import { initializeSocket } from './config/socketConfig.js'
import { sanitizeInput } from './middleware/sanitizeMiddleware.js'
import { errorHandler, notFound, requestLogger } from './middleware/errorMiddleware.js'
import employeeRoutes from './routes/employeeRoutes.js'
import authRoutes from './routes/authRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import userRoutes from './routes/userRoutes.js'
import fileRoutes from './routes/fileRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import auditRoutes from './routes/auditRoutes.js'
import documentQaRoutes from './routes/documentQaRoutes.js'

const REQUIRED_ENV = ['JWT_SECRET', 'MONGODB_URI']
if (process.env.NODE_ENV !== 'test') {
  for (const key of REQUIRED_ENV) {
    if (!process.env[key]) {
      console.error(`Startup failed: Required environment variable ${key} is missing.`)
      process.exit(1)
    }
  }
}

const app = express()
const server = http.createServer(app)
const io = initializeSocket(server)
app.set('io', io)

const PORT = process.env.PORT || 5000

// Security headers, restricted CORS, bounded JSON body parsing, cookies, and sanitization
app.use(helmetMiddleware)
app.use(corsMiddleware)
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())
app.use(sanitizeInput)
app.use(requestLogger)

app.get('/api/health', (_req, res) => {
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }
  const readyState = mongoose.connection.readyState
  res.status(200).json({
    status: 'ok',
    service: 'pulseworks-backend',
    mongodb: {
      state: states[readyState] || 'unknown',
      host: mongoose.connection.host || null,
      database: mongoose.connection.name || null,
    },
  })
})

// API Routes
app.use('/tasks', taskRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/users', userRoutes)
app.use('/api/users', userRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/files', fileRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/audit-logs', auditRoutes)
app.use('/api/document-qa', documentQaRoutes)

app.use(notFound)
app.use(errorHandler)

if (process.env.NODE_ENV !== 'test') {
  connectDB()

  server.listen(PORT, () => {
    console.log(`pulseworks-backend running on http://localhost:${PORT}`)
    console.log('Socket.IO server is ready')
  })
}

export { app, server, io }
