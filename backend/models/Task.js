import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters'],
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    assignedTo: {
      type: String,
      trim: true,
      default: 'Unassigned',
    },
    assigneeId: {
      type: String,
      trim: true,
      default: 'u-1',
    },
    createdById: {
      type: String,
      trim: true,
      default: '',
    },
    createdByName: {
      type: String,
      trim: true,
      default: 'Admin',
    },
    createdByRole: {
      type: String,
      trim: true,
      default: 'admin',
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High', 'Critical'],
        message: 'Priority must be Low, Medium, High, or Critical',
      },
      default: 'Medium',
    },
    dueDate: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Todo', 'In Progress', 'In Review', 'Completed'],
        message: 'Status must be Pending, Todo, In Progress, In Review, or Completed',
      },
      default: 'Pending',
    },
    tags: {
      type: [String],
      default: [],
    },
    aiSummary: {
      type: String,
      default: null,
    },
    attachmentUrl: {
      type: String,
      default: null,
    },
    attachmentName: {
      type: String,
      default: null,
    },
    attachmentType: {
      type: String,
      default: null,
    },
    attachmentSize: {
      type: String,
      default: null,
    },
    attachmentPublicId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
)

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)
