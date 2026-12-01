import 'dotenv/config'
import process from 'node:process'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import tasksRouter from './routes/tasks.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }
  res.json({
    status: readyState === 1 ? 'ok' : 'degraded',
    mongodb: {
      state: states[readyState] || 'unknown',
      host: mongoose.connection.host || null,
      database: mongoose.connection.name || null,
    },
  })
})

app.use('/api/tasks', tasksRouter)

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`PulseWorks API server running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
