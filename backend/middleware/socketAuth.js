import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

export async function socketAuth(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization?.startsWith('Bearer ')
        ? socket.handshake.headers.authorization.split(' ')[1]
        : null)

    if (!token) {
      return next(new Error('Authentication token missing for Socket.IO connection'))
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id).select('-password').lean()
    if (!user) {
      return next(new Error('User not found for Socket.IO connection'))
    }

    socket.user = user
    return next()
  } catch {
    return next(new Error('Invalid or expired Socket.IO authentication token'))
  }
}
