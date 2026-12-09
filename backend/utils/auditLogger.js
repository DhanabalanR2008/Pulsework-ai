import { AuditLog } from '../models/AuditLog.js'
import { logger } from './logger.js'

export function parseDeviceFromReq(req) {
  if (req.body?.device) return String(req.body.device)
  const ua = String(req.headers?.['user-agent'] || '')
  if (!ua) return 'Unknown Device'

  const browser = ua.includes('Edg/')
    ? 'Edge'
    : ua.includes('Chrome/')
      ? 'Chrome'
      : ua.includes('Firefox/')
        ? 'Firefox'
        : ua.includes('Safari/')
          ? 'Safari'
          : 'Browser'

  const os = /Windows/i.test(ua)
    ? 'Windows'
    : /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/i.test(ua)
        ? 'iOS'
        : /Mac OS X|Macintosh/i.test(ua)
          ? 'macOS'
          : /Linux/i.test(ua)
            ? 'Linux'
            : 'Unknown OS'

  return `${browser} • ${os}`
}

export async function recordAuditLog(req, { actor, role, action, resource, status = 'Success', device, location }) {
  const resolvedActor = actor || req.user?.fullName || 'Workspace User'
  const resolvedRole = role || req.user?.role || 'employee'
  const resolvedDevice = device ?? parseDeviceFromReq(req)
  const resolvedLocation = location ?? String(req.body?.location || req.headers?.['x-timezone'] || '')

  const logLevel = status === 'Denied' ? 'warn' : 'info'
  logger.log(logLevel, action, {
    actor: resolvedActor,
    role: resolvedRole,
    resource,
    device: resolvedDevice,
    location: resolvedLocation,
    status,
  })

  try {
    const saved = await AuditLog.create({
      actor: resolvedActor,
      role: resolvedRole,
      action,
      resource,
      device: resolvedDevice,
      location: resolvedLocation,
      status,
    })

    const io = req.app?.get('io')
    if (io) {
      io.to('admins').emit('audit:created', saved.toObject())
    }
    return saved
  } catch {
    return null
  }
}
