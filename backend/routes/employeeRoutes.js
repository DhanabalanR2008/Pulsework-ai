import { Router } from 'express'
import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  getEmployees,
  updateEmployee,
} from '../controllers/employeeController.js'
import { protect } from '../middleware/authMiddleware.js'
import { adminOnly } from '../middleware/adminMiddleware.js'
import { employeeSchema, validateBody } from '../middleware/validationMiddleware.js'

const router = Router()

router.use(protect)

router.get('/', getEmployees)
router.get('/:id', getEmployeeById)
router.post('/', adminOnly, validateBody(employeeSchema), createEmployee)
router.put('/:id', adminOnly, validateBody(employeeSchema.partial()), updateEmployee)
router.delete('/:id', adminOnly, deleteEmployee)

export default router
