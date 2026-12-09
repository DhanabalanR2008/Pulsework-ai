import path from 'path'
import { fileURLToPath } from 'url'
import winston from 'winston'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const backendRoot = path.resolve(__dirname, '..')

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const details = Object.entries(meta)
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([key, value]) => `${key}=${value}`)
      .join(' | ')
    return details
      ? `[${timestamp}] ${level.toUpperCase()}: ${message} | ${details}`
      : `[${timestamp}] ${level.toUpperCase()}: ${message}`
  })
)

export const logger = winston.createLogger({
  level: 'info',
  format: logFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(backendRoot, 'error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(backendRoot, 'combined.log'),
    }),
  ],
})
