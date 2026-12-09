import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Todo', 'In Progress', 'In Review', 'Completed'],
      default: 'Todo',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    assigneeId: {
      type: String,
      default: 'u-1',
    },
    dueDate: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    aiSummary: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
)

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)
