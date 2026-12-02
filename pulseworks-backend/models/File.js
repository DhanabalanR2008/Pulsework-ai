import mongoose from 'mongoose'

const fileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
    resourceType: {
      type: String,
      default: 'auto',
    },
    format: {
      type: String,
      default: '',
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
    },
    sizeBytes: {
      type: Number,
      default: 0,
    },
    sizeLabel: {
      type: String,
      default: '1 KB',
    },
    uploadedBy: {
      type: String,
      default: 'Workspace User',
    },
  },
  { timestamps: true }
)

export const FileRecord = mongoose.models.FileRecord || mongoose.model('FileRecord', fileSchema)
