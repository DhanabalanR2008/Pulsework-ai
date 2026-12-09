import { Router } from 'express'
import { changePassword, getAuthUsers, getMe, login, logout, register, updateMe } from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import {
  authChangePasswordSchema,
  authLoginSchema,
  authRegisterSchema,
  authUpdateProfileSchema,
  validateBody,
} from '../middleware/validationMiddleware.js'

const router = Router()

router.post('/register', validateBody(authRegisterSchema), register)
router.post('/login', validateBody(authLoginSchema), login)
router.post('/logout', protect, logout)
router.get('/me', protect, getMe)
router.put('/me', protect, validateBody(authUpdateProfileSchema), updateMe)
router.put('/password', protect, validateBody(authChangePasswordSchema), changePassword)
router.get('/users', protect, getAuthUsers)

export default router
