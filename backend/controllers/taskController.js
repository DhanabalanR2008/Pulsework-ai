import mongoose from 'mongoose'
import { Task } from '../models/Task.js'
import { pickAllowedFields } from '../middleware/sanitizeMiddleware.js'
import { recordAuditLog } from '../utils/auditLogger.js'

const ALLOWED_TASK_FIELDS = [
  'title',
  'description',
  'assignedTo',
  'assigneeId',
  'createdById',
  'createdByName',
  'createdByRole',
  'priority',
  'dueDate',
  'status',
  'tags',
  'aiSummary',
  'attachmentUrl',
  'attachmentName',
  'attachmentType',
  'attachmentSize',
  'attachmentPublicId',
]

export const getTasks = async (_req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }).lean()
    res.status(200).json(tasks)
  } catch (err) {
    next(err)
  }
}

export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid Task ObjectId.' })
    }
    const task = await Task.findById(id).lean()
    if (!task) {
      return res.status(404).json({ success: false, message: `Task ${id} not found.` })
    }
    res.status(200).json(task)
  } catch (err) {
    next(err)
  }
}

export const createTask = async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body, ALLOWED_TASK_FIELDS)

    if (req.user) {
      payload.createdById = String(req.user._id)
      payload.createdByName = req.user.fullName
      payload.createdByRole = req.user.role

      // Employees can only create/assign tasks for themselves; Admins can assign to anyone
      if (req.user.role !== 'admin') {
        payload.assigneeId = String(req.user._id)
        payload.assignedTo = req.user.fullName
      }
    }

    const task = await Task.create(payload)
    const io = req.app.get('io')
    if (io) {
      io.emit('task:created', task)

      const assigneeId = task.assigneeId ? String(task.assigneeId) : ''
      const creatorId = req.user?._id ? String(req.user._id) : String(payload.createdById || '')
      if (assigneeId && assigneeId !== creatorId) {
        io.to(`user:${assigneeId}`).emit('task:assigned', {
          task,
          assignedBy: req.user?.fullName || payload.createdByName || 'Admin',
          assignedByRole: req.user?.role || payload.createdByRole || 'admin',
        })
      }
    }

    await recordAuditLog(req, {
      actor: req.user?.fullName || req.body?.actor || payload.assignedTo || 'Workspace User',
      role: req.user?.role || req.body?.role || 'employee',
      action: 'TASK_CREATED',
      resource: `${task._id}: ${task.title}`,
      status: 'Success',
    })
    res.status(201).json(task)
  } catch (err) {
    next(err)
  }
}

export const createBulkTasks = async (req, res, next) => {
  try {
    const items = Array.isArray(req.body) ? req.body : []
    if (!items.length) {
      return res.status(400).json({ success: false, message: 'Expected a non-empty array of tasks.' })
    }
    const sanitizedItems = items.map((item) => pickAllowedFields(item, ALLOWED_TASK_FIELDS))
    const created = await Task.insertMany(sanitizedItems, { ordered: false })
    res.status(201).json(created)
  } catch (err) {
    next(err)
  }
}

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid Task ObjectId.' })
    }
    const existing = await Task.findById(id)
    if (!existing) {
      return res.status(404).json({ success: false, message: `Task ${id} not found.` })
    }

    if (req.user && req.user.role !== 'admin') {
      const userId = String(req.user._id)
      const isOwnerOrAssignee =
        existing.assigneeId === userId || existing.createdById === userId
      if (!isOwnerOrAssignee) {
        return res.status(403).json({
          success: false,
          message: 'You can only update tasks assigned to you or created by you.',
        })
      }
    }

    const updates = pickAllowedFields(req.body, ALLOWED_TASK_FIELDS)
    if (req.user && req.user.role !== 'admin') {
      delete updates.assigneeId
      delete updates.assignedTo
      delete updates.createdById
      delete updates.createdByName
      delete updates.createdByRole
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update.' })
    }
    const updated = await Task.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean()
    await recordAuditLog(req, {
      actor: req.user?.fullName || 'Workspace User',
      role: req.user?.role || 'employee',
      action: 'TASK_UPDATED',
      resource: `${updated._id}: ${updated.title}`,
      status: 'Success',
    })
    res.status(200).json(updated)
  } catch (err) {
    next(err)
  }
}

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid Task ObjectId.' })
    }
    const existing = await Task.findById(id)
    if (!existing) {
      return res.status(404).json({ success: false, message: `Task ${id} not found.` })
    }

    if (req.user && req.user.role !== 'admin') {
      const userId = String(req.user._id)
      const canEmployeeDelete =
        existing.createdById === userId && existing.createdByRole !== 'admin'
      if (!canEmployeeDelete) {
        await recordAuditLog(req, {
          actor: req.user?.fullName || 'Workspace User',
          role: req.user?.role || 'employee',
          action: 'DELETE_TASK_ATTEMPT',
          resource: `${existing._id}: ${existing.title}`,
          status: 'Denied',
        })
        return res.status(403).json({
          success: false,
          message: 'You can only delete tasks you created yourself.',
        })
      }
    }

    await Task.findByIdAndDelete(id).lean()
    await recordAuditLog(req, {
      actor: req.user?.fullName || 'Workspace User',
      role: req.user?.role || 'employee',
      action: 'TASK_DELETED',
      resource: `${existing._id}: ${existing.title}`,
      status: 'Success',
    })
    res.status(200).json({ deleted: true, _id: id })
  } catch (err) {
    next(err)
  }
}
