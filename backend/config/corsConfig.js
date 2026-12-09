import cors from 'cors'

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean)

export const corsOptions = {
  origin(origin, callback) {
    // Allow requests without Origin header (e.g. Postman, curl, server-to-server)
    if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
      return callback(null, true)
    }
    return callback(new Error(`CORS policy blocked unauthorized origin: ${origin}`))
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-timezone'],
  credentials: true,
}

export const corsMiddleware = cors(corsOptions)
