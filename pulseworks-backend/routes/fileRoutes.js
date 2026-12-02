import { Router } from 'express'
import multer from 'multer'
import { deleteFile, getFiles, uploadFile } from '../controllers/fileController.js'

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max
  },
})

router.get('/', getFiles)
router.post('/', upload.single('file'), uploadFile)
router.delete('/:id', deleteFile)

export default router
