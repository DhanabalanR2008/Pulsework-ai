import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

export const protect = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Authentication token is required (Bearer token missing).')
      error.statusCode = 401
      throw error
    }

    const token = authHeader.split(' ')[1]
    const secret = process.env.JWT_SECRET || 'pulseworks_dev_fallback_secret'

    const decoded = jwt.verify(token, secret, {
      issuer: 'pulseworks-api',
      audience: 'pulseworks-client',
    })

    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      const error = new Error('User account not found.')
      error.statusCode = 401
      throw error
    }

    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      error.statusCode = 401
      error.message = 'Invalid or expired JWT token.'
    }
    next(error)
  }
}
