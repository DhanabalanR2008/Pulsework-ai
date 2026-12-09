import { fileTypeFromBuffer } from 'file-type'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/zip',
])

const TEXT_FALLBACK_EXTENSIONS = new Set(['txt', 'csv', 'md', 'json'])

export async function validateUploadedFile(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: 'No file provided.' })
    }

    const detected = await fileTypeFromBuffer(req.file.buffer)
    if (detected) {
      if (!ALLOWED_MIME_TYPES.has(detected.mime)) {
        return res.status(400).json({
          success: false,
          message: `Unsupported or unsafe file type (${detected.mime}).`,
        })
      }
      return next()
    }

    // Plain-text formats (txt, csv, md, json) do not have binary magic bytes
    const ext = (req.file.originalname || '').split('.').pop()?.toLowerCase() || ''
    if (TEXT_FALLBACK_EXTENSIONS.has(ext) && !req.file.buffer.includes(0)) {
      return next()
    }

    return res.status(400).json({
      success: false,
      message: 'Unrecognized or unsupported file signature.',
    })
  } catch (err) {
    return next(err)
  }
}
