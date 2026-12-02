import mongoose from 'mongoose'
import { Task } from '../models/Task.js'
import { AuditLog } from '../models/AuditLog.js'
import { pickAllowedFields } from '../middleware/sanitizeMiddleware.js'

const ALLOWED_TASK_FIELDS = [
  'title',
  'description',
  'assignedTo',
  'assigneeId',
  'priority',
  'dueDate',
  'status',
  'tags',
  'aiSummary',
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
    const task = await Task.create(payload)
    await AuditLog.create({
      actor: req.body?.actor || payload.assignedTo || 'Workspace User',
      role: req.body?.role || 'member',
      action: 'TASK_CREATED',
      resource: `${task._id}: ${task.title}`,
      status: 'Success',
    }).catch(() => {})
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
    const updates = pickAllowedFields(req.body, ALLOWED_TASK_FIELDS)
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update.' })
    }
    const updated = await Task.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean()
    if (!updated) {
      return res.status(404).json({ success: false, message: `Task ${id} not found.` })
    }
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
    const deleted = await Task.findByIdAndDelete(id).lean()
    if (!deleted) {
      return res.status(404).json({ success: false, message: `Task ${id} not found.` })
    }
    await AuditLog.create({
      actor: 'Workspace Admin',
      role: 'admin',
      action: 'TASK_DELETED',
      resource: id,
      status: 'Success',
    }).catch(() => {})
    res.status(200).json({ deleted: true, _id: id })
  } catch (err) {
    next(err)
  }
}
