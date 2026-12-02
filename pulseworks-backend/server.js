import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import { helmetMiddleware } from './config/helmetConfig.js'
import { corsMiddleware } from './config/corsConfig.js'
import { connectDB } from './config/db.js'
import { sanitizeInput } from './middleware/sanitizeMiddleware.js'
import { errorHandler, notFound, requestLogger } from './middleware/errorMiddleware.js'
import employeeRoutes from './routes/employeeRoutes.js'
import authRoutes from './routes/authRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import userRoutes from './routes/userRoutes.js'
import fileRoutes from './routes/fileRoutes.js'

const app = express()
const PORT = process.env.PORT || 5000

// Security headers, restricted CORS, JSON body parsing, and input sanitization
app.use(helmetMiddleware)
app.use(corsMiddleware)
app.use(express.json())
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

// Task 9 root endpoints (/tasks, /users) + /api/* endpoints for frontend proxy
app.use('/tasks', taskRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/users', userRoutes)
app.use('/api/users', userRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/files', fileRoutes)

app.use(notFound)
app.use(errorHandler)

connectDB()

app.listen(PORT, () => {
  console.log(`pulseworks-backend running on http://localhost:${PORT}`)
})
