import mongoose from 'mongoose'
import { User } from '../models/User.js'
import { pickAllowedFields } from '../middleware/sanitizeMiddleware.js'

const ALLOWED_CREATE_FIELDS = ['fullName', 'email', 'password', 'role', 'title', 'organization']
const ALLOWED_UPDATE_FIELDS = ['fullName', 'email', 'password', 'role', 'title', 'organization']

export const getUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean()
    res.status(200).json(users)
  } catch (err) {
    next(err)
  }
}

export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid User ObjectId.' })
    }
    const user = await User.findById(id).select('-password').lean()
    if (!user) {
      return res.status(404).json({ success: false, message: `User ${id} not found.` })
    }
    res.status(200).json(user)
  } catch (err) {
    next(err)
  }
}

export const createUser = async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body, ALLOWED_CREATE_FIELDS)
    if (!payload.fullName && req.body?.name) {
      payload.fullName = req.body.name
    }

    const initials = (payload.fullName || 'PW')
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase())
      .join('')
      .slice(0, 2)

    const user = await User.create({
      ...payload,
      avatar: initials || 'PW',
      title: payload.title || (payload.role === 'admin' ? 'Workspace Administrator' : 'Team Member'),
    })

    const safeUser = user.toJSON()
    res.status(201).json(safeUser)
  } catch (err) {
    next(err)
  }
}

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid User ObjectId.' })
    }
    const updates = pickAllowedFields(req.body, ALLOWED_UPDATE_FIELDS)
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update.' })
    }

    const user = await User.findById(id).select('+password')
    if (!user) {
      return res.status(404).json({ success: false, message: `User ${id} not found.` })
    }

    Object.assign(user, updates)
    await user.save()

    res.status(200).json(user.toJSON())
  } catch (err) {
    next(err)
  }
}

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid User ObjectId.' })
    }
    const deleted = await User.findByIdAndDelete(id).select('-password').lean()
    if (!deleted) {
      return res.status(404).json({ success: false, message: `User ${id} not found.` })
    }
    res.status(200).json({ deleted: true, _id: id })
  } catch (err) {
    next(err)
  }
}
