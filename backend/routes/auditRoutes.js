import { Router } from 'express'
import { AuditLog } from '../models/AuditLog.js'
import { protect } from '../middleware/authMiddleware.js'
import { adminOnly } from '../middleware/adminMiddleware.js'

const router = Router()

router.get('/', protect, adminOnly, async (_req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).lean()
    res.status(200).json(logs)
  } catch (err) {
    next(err)
  }
})

export default router
