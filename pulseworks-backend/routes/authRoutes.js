import { Router } from 'express'
import { User } from '../models/User.js'
import { AuditLog } from '../models/AuditLog.js'

const router = Router()

router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean()
    res.status(200).json(users)
  } catch (err) {
    next(err)
  }
})

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, name, email, password, role, orgName, organization } = req.body || {}
    const displayName = (fullName || name || '').trim()
    if (!displayName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' })
    }

    const initials = displayName
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase())
      .join('')
      .slice(0, 2)

    const user = await User.create({
      fullName: displayName,
      email: String(email).trim().toLowerCase(),
      password,
      role: role === 'admin' ? 'admin' : 'member',
      title: role === 'admin' ? 'Workspace Administrator' : 'Team Member',
      avatar: initials || 'PW',
      organization: (orgName || organization || 'Enterprise Workspace').trim(),
    })

    await AuditLog.create({
      actor: user.fullName,
      role: user.role,
      action: 'USER_REGISTER',
      resource: user.email,
      status: 'Success',
    }).catch(() => {})

    res.status(201).json(user.toJSON())
  } catch (err) {
    next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    let user = await User.findOne({ email: normalizedEmail }).select('+password')

    if (!user) {
      const derivedName = normalizedEmail
        .split('@')[0]
        .replace('.', ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
      const role = normalizedEmail.includes('admin') ? 'admin' : 'member'
      user = await User.create({
        fullName: derivedName,
        email: normalizedEmail,
        password,
        role,
        title: role === 'admin' ? 'Workspace Administrator' : 'Enterprise Member',
        avatar: normalizedEmail.slice(0, 2).toUpperCase(),
        organization: 'Enterprise Workspace',
      })
    } else {
      const valid = await user.comparePassword(password)
      if (!valid) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' })
      }
    }

    await AuditLog.create({
      actor: user.fullName,
      role: user.role,
      action: 'USER_LOGIN',
      resource: user.email,
      status: 'Success',
    }).catch(() => {})

    res.status(200).json(user.toJSON())
  } catch (err) {
    next(err)
  }
})

export default router
