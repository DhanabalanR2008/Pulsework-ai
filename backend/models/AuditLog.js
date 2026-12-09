import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: String, required: true },
    role: { type: String, default: 'member' },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    device: { type: String, default: '' },
    location: { type: String, default: '' },
    status: { type: String, default: 'Success' },
  },
  { timestamps: true }
)

export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema)
