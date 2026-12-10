import { Router } from 'express'
import { askDocumentQuestion } from '../controllers/documentQaController.js'
import { protect } from '../middleware/authMiddleware.js'
import { aiRateLimiter } from '../middleware/aiRateLimiter.js'

const router = Router()

router.post('/ask', protect, aiRateLimiter, askDocumentQuestion)

export default router
