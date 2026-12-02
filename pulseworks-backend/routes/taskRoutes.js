import { Router } from 'express'
import {
  createBulkTasks,
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../controllers/taskController.js'

const router = Router()

router.get('/', getTasks)
router.get('/:id', getTaskById)
router.post('/', createTask)
router.post('/bulk', createBulkTasks)
router.put('/:id', updateTask)
router.patch('/:id', updateTask)
router.delete('/:id', deleteTask)

export default router
