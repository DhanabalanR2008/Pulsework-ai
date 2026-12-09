import mongoose from 'mongoose'
import { User } from '../models/User.js'
import { Employee } from '../models/Employee.js'
import { AuditLog } from '../models/AuditLog.js'
import { generateToken } from '../utils/generateToken.js'
import { recordAuditLog } from '../utils/auditLogger.js'

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

export const register = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please check MongoDB Atlas connection.',
      })
    }
    const { fullName, name, email, password, role, orgName, organization } = req.body || {}
    const displayName = (fullName || name || '').trim()

    if (!displayName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and password are required.',
      })
    }

    if (!STRONG_PASSWORD_REGEX.test(String(password))) {
      return res.status(400).json({
        success: false,
        message:
          'Password must be at least 8 characters and include 1 uppercase, 1 lowercase, 1 number, and 1 special character.',
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const [existingUser, existingEmployee] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      Employee.findOne({ email: normalizedEmail }),
    ])
    if (existingUser || existingEmployee) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered. Each user and employee must have a unique email.',
      })
    }

    const initials = displayName
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase())
      .join('')
      .slice(0, 2)

    const assignedRole = role === 'admin' ? 'admin' : 'employee'

    // User.js pre('save') hook hashes password using bcryptjs (12 salt rounds)
    const user = await User.create({
      fullName: displayName,
      email: normalizedEmail,
      password,
      role: assignedRole,
      title: assignedRole === 'admin' ? 'Workspace Administrator' : 'Employee',
      avatar: initials || 'PW',
      organization: (orgName || organization || 'Enterprise Workspace').trim(),
    })

    const token = generateToken(user._id, user.role)

    await recordAuditLog(req, {
      actor: user.fullName,
      role: user.role,
      action: 'USER_REGISTER',
      resource: user.email,
      status: 'Success',
    })

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: user.toJSON(),
    })
  } catch (err) {
    next(err)
  }
}

export const login = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please check MongoDB Atlas connection.',
      })
    }
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const user = await User.findOne({ email: normalizedEmail }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      await AuditLog.create({
        actor: normalizedEmail,
        role: user.role,
        action: 'USER_LOGIN_FAILED',
        resource: normalizedEmail,
        status: 'Denied',
      }).catch(() => {})

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = generateToken(user._id, user.role)

    await recordAuditLog(req, {
      actor: user.fullName,
      role: user.role,
      action: 'USER_LOGIN',
      resource: user.email,
      status: 'Success',
    })

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: user.toJSON(),
    })
  } catch (err) {
    next(err)
  }
}

export const logout = async (req, res, next) => {
  try {
    await recordAuditLog(req, {
      actor: req.user?.fullName || 'Workspace User',
      role: req.user?.role || 'employee',
      action: 'USER_LOGOUT',
      resource: req.user?.email || '',
      status: 'Success',
    })
    res.status(200).json({ success: true, message: 'Logged out' })
  } catch (err) {
    next(err)
  }
}

export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  })
}

export const updateMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' })
    }

    const { fullName, email, title, organization, avatarUrl } = req.body || {}
    if (fullName !== undefined) {
      const trimmed = String(fullName).trim()
      if (trimmed.length < 2) {
        return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' })
      }
      user.fullName = trimmed
      const initials = trimmed
        .split(/\s+/)
        .map((n) => n[0]?.toUpperCase())
        .join('')
        .slice(0, 2)
      user.avatar = initials || 'PW'
    }
    if (email !== undefined) {
      const normalized = String(email).trim().toLowerCase()
      if (!/^\S+@\S+\.\S+$/.test(normalized)) {
        return res.status(400).json({ success: false, message: 'Please provide a valid email address.' })
      }
      user.email = normalized
    }
    if (title !== undefined) {
      user.title = String(title).trim() || 'Employee'
    }
    if (organization !== undefined) {
      user.organization = String(organization).trim() || 'Enterprise Workspace'
    }
    if (avatarUrl !== undefined) {
      user.avatarUrl = String(avatarUrl).trim()
    }

    await user.save()

    await AuditLog.create({
      actor: user.fullName,
      role: user.role,
      action: 'PROFILE_UPDATE',
      resource: user.email,
      status: 'Success',
    }).catch(() => {})

    res.status(200).json({
      success: true,
      user: user.toJSON(),
    })
  } catch (err) {
    next(err)
  }
}

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {}
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new passwords are required.' })
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' })
    }

    const user = await User.findById(req.user._id).select('+password')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' })
    }

    const matches = await user.comparePassword(currentPassword)
    if (!matches) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' })
    }

    user.password = String(newPassword)
    await user.save()

    await AuditLog.create({
      actor: user.fullName,
      role: user.role,
      action: 'PASSWORD_CHANGE',
      resource: user.email,
      status: 'Success',
    }).catch(() => {})

    res.status(200).json({ success: true, message: 'Password updated successfully.' })
  } catch (err) {
    next(err)
  }
}

export const getAuthUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean()
    res.status(200).json(users)
  } catch (err) {
    next(err)
  }
}
