import { Server } from 'socket.io'
import { socketAuth } from '../middleware/socketAuth.js'

export function initializeSocket(httpServer) {
  const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  })

  io.use(socketAuth)

  io.on('connection', (socket) => {
    if (socket.user?._id) {
      socket.join(`user:${String(socket.user._id)}`)
      if (socket.user.role === 'admin') {
        socket.join('admins')
      }
    }

    socket.on('workspace:activity', (payload) => {
      io.emit('workspace:activity', {
        ...payload,
        actor: socket.user?.fullName || 'Workspace User',
        timestamp: new Date().toISOString(),
      })
    })
  })

  return io
}
