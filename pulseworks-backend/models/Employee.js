import mongoose from 'mongoose'

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      default: 'Team Member',
      trim: true,
    },
    department: {
      type: String,
      default: 'Engineering',
      trim: true,
    },
  },
  { timestamps: true }
)

export const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema)
