import process from 'node:process'
import mongoose from 'mongoose'

export async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in .env')
  }

  const dbName = process.env.MONGODB_DB_NAME || 'pulseworks_ai'

  const conn = await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 8000,
  })

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`)
  return conn
}
