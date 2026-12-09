import { z } from 'zod'

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const firstIssue = result.error.issues?.[0]
      return res.status(400).json({
        success: false,
        message: firstIssue?.message || 'Validation failed.',
        errors: result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }
    req.body = result.data
    return next()
  }
}

export const authRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  title: z.string().trim().optional(),
  organization: z.string().trim().optional(),
  role: z.enum(['admin', 'employee']).optional(),
})

export const authLoginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const authUpdateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().trim().email('Please provide a valid email address').optional(),
  title: z.string().trim().optional(),
  organization: z.string().trim().optional(),
  avatarUrl: z.string().trim().optional(),
})

export const authChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
})

export const taskCreateSchema = z.object({
  title: z.string().trim().min(2, 'Task title must be at least 2 characters').max(200),
  description: z.string().trim().optional(),
  assignedTo: z.string().trim().optional(),
  assigneeId: z.string().trim().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  dueDate: z.string().trim().optional(),
  status: z.enum(['Pending', 'Todo', 'In Progress', 'In Review', 'Completed']).optional(),
  tags: z.array(z.string()).optional(),
  aiSummary: z.string().nullable().optional(),
  attachmentUrl: z.string().nullable().optional(),
  attachmentName: z.string().nullable().optional(),
  attachmentType: z.string().nullable().optional(),
  attachmentSize: z.string().nullable().optional(),
  attachmentPublicId: z.string().nullable().optional(),
})

export const taskUpdateSchema = taskCreateSchema.partial()

export const employeeSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please provide a valid email address'),
  role: z.string().trim().optional(),
  department: z.string().trim().optional(),
})
