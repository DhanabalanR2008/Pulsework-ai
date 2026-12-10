import { Router } from 'express'
import multer from 'multer'
import { deleteFile, getFiles, uploadFile } from '../controllers/fileController.js'
import { protect } from '../middleware/authMiddleware.js'
import { validateUploadedFile } from '../middleware/fileValidationMiddleware.js'

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max
  },
})

router.use(protect)

router.get('/', getFiles)
router.post('/', upload.single('file'), validateUploadedFile, uploadFile)
router.post('/upload', upload.single('file'), validateUploadedFile, uploadFile)
router.delete('/:id', deleteFile)

export default router
