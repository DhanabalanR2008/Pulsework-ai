import { Router } from 'express'
import { askDocument, generateResponse } from '../controllers/aiController.js'
import { aiRateLimiter } from '../middleware/aiRateLimiter.js'

const router = Router()

router.post('/generate', aiRateLimiter, generateResponse)
router.post('/ask', aiRateLimiter, askDocument)

export default router
