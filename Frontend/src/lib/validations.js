import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().trim().min(1, 'Password is required.'),
  rememberMe: z.boolean().default(true),
})

const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter.')
  .regex(/[a-z]/, 'Password must contain at least 1 lowercase letter.')
  .regex(/[0-9]/, 'Password must contain at least 1 number.')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least 1 special character.')

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
    orgName: z.string().trim().min(2, 'Organization name must be at least 2 characters.'),
    email: z.string().trim().min(1, 'Work email is required.').email('Enter a valid email address.'),
    role: z.enum(['employee', 'admin']),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export const taskSchema = z.object({
  title: z.string().trim().min(3, 'Task title must be at least 3 characters.'),
  description: z.string().trim().optional().default(''),
  status: z.enum(['Pending', 'Todo', 'In Progress', 'In Review', 'Completed']),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  assigneeId: z.string().optional().default('unassigned'),
  dueDate: z.string().min(1, 'Due date is required.'),
  tagsInput: z.string().optional().default(''),
  attachment: z
    .custom((val) => val === undefined || val === null || val instanceof FileList)
    .refine(
      (val) => !(val instanceof FileList) || !val[0] || val[0].size <= 15 * 1024 * 1024,
      'Attachment must be 15 MB or less.'
    )
    .optional(),
})

export const employeeDirectorySchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  role: z.string().trim().min(2, 'Role is required.'),
  department: z.string().trim().min(2, 'Department is required.'),
})

export const simpleEmployeeSchema = z.object({
  name: z.string().trim().min(2, 'Employee name must be at least 2 characters.'),
  email: z.string().trim().min(1, 'Employee email is required.').email('Enter a valid email address.'),
})

export function getUserSchema(isEditing) {
  return z.object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
    email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
    password: isEditing
      ? z
          .string()
          .refine((val) => val.length === 0 || val.length >= 6, {
            message: 'New password must be at least 6 characters.',
          })
      : z.string().min(6, 'Password must be at least 6 characters.'),
    role: z.enum(['employee', 'admin']),
  })
}

export const chatMessageSchema = z.object({
  message: z.string().trim().min(1, 'Please enter a message before sending.'),
})

export const aiQuestionSchema = z.object({
  question: z.string().trim().min(2, 'Please enter a question (at least 2 characters).'),
})

export const mockPostSchema = z.object({
  title: z.string().trim().min(3, 'Task title must be at least 3 characters.'),
  completed: z.boolean().default(false),
})

export const fileUploadSchema = z.object({
  files: z
    .custom((val) => val instanceof FileList && val.length > 0, {
      message: 'Please select a file (image, PDF, document, etc.) to upload.',
    })
    .refine(
      (val) => !(val instanceof FileList) || !val[0] || val[0].size <= 15 * 1024 * 1024,
      'File size must be 15 MB or less.'
    ),
})
