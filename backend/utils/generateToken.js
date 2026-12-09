import jwt from 'jsonwebtoken'

export function generateToken(userId, role) {
  const secret = process.env.JWT_SECRET || 'pulseworks_dev_fallback_secret'
  return jwt.sign({ id: userId, role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    issuer: 'pulseworks-api',
    audience: 'pulseworks-client',
  })
}
