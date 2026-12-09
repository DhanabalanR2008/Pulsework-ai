import { Router } from 'express'
import {
  createBulkTasks,
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../controllers/taskController.js'
import { protect } from '../middleware/authMiddleware.js'
import { taskCreateSchema, taskUpdateSchema, validateBody } from '../middleware/validationMiddleware.js'

const router = Router()

router.use(protect)

router.get('/', getTasks)
router.get('/:id', getTaskById)
router.post('/', validateBody(taskCreateSchema), createTask)
router.post('/bulk', createBulkTasks)
router.put('/:id', validateBody(taskUpdateSchema), updateTask)
router.patch('/:id', validateBody(taskUpdateSchema), updateTask)
router.delete('/:id', deleteTask)

export default router
