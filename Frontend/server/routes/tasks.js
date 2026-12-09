import { Router } from 'express'
import { Task } from '../models/Task.js'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }).lean()
    res.json(tasks)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const task = await Task.create(req.body)
    res.status(201).json(task)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.post('/bulk', async (req, res) => {
  try {
    const items = Array.isArray(req.body) ? req.body : []
    if (!items.length) {
      return res.status(400).json({ error: 'Expected a non-empty array of tasks' })
    }
    const created = await Task.insertMany(items, { ordered: false })
    res.status(201).json(created)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.patch('/:id', async (req, res) => {
  try {
    const updated = await Task.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean()
    if (!updated) {
      return res.status(404).json({ error: 'Task not found' })
    }
    res.json(updated)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Task.findOneAndDelete({ id: req.params.id }).lean()
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' })
    }
    res.json({ deleted: true, id: req.params.id })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
