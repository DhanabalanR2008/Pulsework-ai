import mongoose from 'mongoose'
import cloudinary from '../config/cloundinaryConfig.js'
import { FileRecord } from '../models/File.js'
import { AuditLog } from '../models/AuditLog.js'
import { extractTextFromBuffer } from '../services/pdfExtractor.js'
import { chunkText } from '../services/textChunkService.js'
import {
  deleteDocumentFromPinecone,
  storeChunks,
} from '../services/pineconeService.js'

function resolveTenantId(req) {
  return (req.user?.organization || req.body?.tenantId || 'Enterprise Workspace').trim()
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function uploadBufferToCloudinary(buffer, originalName, mimeType) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'pulseworks-ai',
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true,
        filename_override: originalName,
      },
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      }
    )
    stream.end(buffer)
  })
}

export const getFiles = async (req, res, next) => {
  try {
    const tenantId = resolveTenantId(req)
    const files = await FileRecord.find({
      $or: [{ tenantId }, { tenantId: { $exists: false } }],
    })
      .sort({ createdAt: -1 })
      .lean()
    res.status(200).json(files)
  } catch (err) {
    next(err)
  }
}

export const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided.' })
    }

    const tenantId = resolveTenantId(req)
    const uploaderId = req.user?._id ? String(req.user._id) : ''

    const result = await uploadBufferToCloudinary(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    )

    const saved = await FileRecord.create({
      name: req.file.originalname,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type || 'auto',
      format: result.format || req.file.originalname.split('.').pop() || '',
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      sizeLabel: formatBytes(req.file.size),
      uploadedBy: req.user?.fullName || req.body?.uploadedBy || 'Workspace User',
      uploaderId,
      tenantId,
    })

    // Extract text, chunk, and index in Pinecone when configured
    try {
      const extractedText = await extractTextFromBuffer(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      )
      const chunks = chunkText(extractedText)
      if (chunks.length > 0) {
        const indexResult = await storeChunks({
          documentId: String(saved._id),
          tenantId,
          filename: saved.name,
          uploaderId,
          chunks,
        })
        if (indexResult.indexed) {
          saved.chunkCount = indexResult.chunkCount
          saved.vectorIndexed = true
          await saved.save()
        }
      }
    } catch (ragErr) {
      console.warn('Pinecone indexing skipped:', ragErr.message)
    }

    await AuditLog.create({
      actor: saved.uploadedBy,
      role: req.user?.role || req.body?.role || 'member',
      action: 'CLOUDINARY_FILE_UPLOAD',
      resource: `${saved.name} (${saved.publicId})`,
      status: 'Success',
    }).catch(() => {})

    res.status(201).json(saved)
  } catch (err) {
    next(err)
  }
}

export const deleteFile = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid File ObjectId.' })
    }
    const existing = await FileRecord.findById(id)
    if (!existing) {
      return res.status(404).json({ success: false, message: `File ${id} not found.` })
    }

    const tenantId = resolveTenantId(req)
    if (existing.tenantId && existing.tenantId !== tenantId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: file belongs to another tenant.',
      })
    }

    await deleteDocumentFromPinecone({
      documentId: String(existing._id),
      chunkCount: existing.chunkCount || 0,
    }).catch(() => {})

    if (existing.publicId) {
      await cloudinary.uploader
        .destroy(existing.publicId, {
          resource_type: existing.resourceType || 'image',
        })
        .catch(() => {})
    }

    await FileRecord.findByIdAndDelete(id)

    await AuditLog.create({
      actor: 'Workspace Admin',
      role: 'admin',
      action: 'CLOUDINARY_FILE_DELETE',
      resource: existing.name,
      status: 'Success',
    }).catch(() => {})

    res.status(200).json({ deleted: true, _id: id })
  } catch (err) {
    next(err)
  }
}
