import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import { User } from './models/User.js'
import { Employee } from './models/Employee.js'
import { Task } from './models/Task.js'
import { FileRecord } from './models/File.js'
import { AuditLog } from './models/AuditLog.js'

async function seed() {
  const conn = await connectDB()
  if (!conn) {
    console.error('Failed to connect to MongoDB. Check MONGODB_URI in .env')
    process.exit(1)
  }

  console.log('Clearing existing database records...')
  await Promise.all([
    User.deleteMany({}),
    Employee.deleteMany({}),
    Task.deleteMany({}),
    FileRecord.deleteMany({}),
    AuditLog.deleteMany({}),
  ])

  console.log('Creating sample users...')
  const adminUser = await User.create({
    fullName: 'Priya Sharma',
    email: 'admin@pulseworks.ai',
    password: 'Password@123',
    role: 'admin',
    title: 'Engineering Director',
    avatar: 'PS',
    organization: 'PulseWorks Enterprise',
  })

  const alexUser = await User.create({
    fullName: 'Alex Rivera',
    email: 'alex@pulseworks.ai',
    password: 'Password@123',
    role: 'employee',
    title: 'Senior Backend Engineer',
    avatar: 'AR',
    organization: 'PulseWorks Enterprise',
  })

  const mayaUser = await User.create({
    fullName: 'Maya Lin',
    email: 'maya@pulseworks.ai',
    password: 'Password@123',
    role: 'employee',
    title: 'Product Designer',
    avatar: 'ML',
    organization: 'PulseWorks Enterprise',
  })

  const liamUser = await User.create({
    fullName: 'Liam Patel',
    email: 'liam@pulseworks.ai',
    password: 'Password@123',
    role: 'employee',
    title: 'DevOps Engineer',
    avatar: 'LP',
    organization: 'PulseWorks Enterprise',
  })

  console.log('Creating sample employee directory records...')
  await Employee.insertMany([
    {
      name: 'Sofia Chen',
      email: 'sofia@pulseworks.ai',
      role: 'QA Lead',
      department: 'Quality Assurance',
    },
    {
      name: 'Noah Brooks',
      email: 'noah@pulseworks.ai',
      role: 'Frontend Engineer',
      department: 'Engineering',
    },
  ])

  console.log('Creating sample tasks...')
  await Task.insertMany([
    {
      title: 'Quarterly Security Access Review',
      description:
        'Audit role permissions across all production workspaces, revoke stale tokens, and publish the Q4 compliance sign-off checklist.',
      assignedTo: alexUser.fullName,
      assigneeId: String(alexUser._id),
      createdById: String(adminUser._id),
      createdByName: adminUser.fullName,
      createdByRole: 'admin',
      priority: 'High',
      dueDate: '2026-12-12',
      status: 'In Progress',
      tags: ['Security', 'Compliance'],
    },
    {
      title: 'Design System Accessibility Audit',
      description:
        'Verify WCAG AA contrast ratios and keyboard focus states across all dashboard tables, modals, and form controls.',
      assignedTo: mayaUser.fullName,
      assigneeId: String(mayaUser._id),
      createdById: String(adminUser._id),
      createdByName: adminUser.fullName,
      createdByRole: 'admin',
      priority: 'Medium',
      dueDate: '2026-12-14',
      status: 'In Review',
      tags: ['Design', 'Accessibility'],
    },
    {
      title: 'Production Database Failover Drill',
      description:
        'Run a scheduled multi-region replica failover simulation and document recovery time metrics for the SRE runbook.',
      assignedTo: liamUser.fullName,
      assigneeId: String(liamUser._id),
      createdById: String(adminUser._id),
      createdByName: adminUser.fullName,
      createdByRole: 'admin',
      priority: 'Critical',
      dueDate: '2026-12-10',
      status: 'Todo',
      tags: ['Infrastructure', 'SRE'],
    },
    {
      title: 'Optimize API Response Caching',
      description:
        'Add short-lived cache headers and query projection tuning for the employee directory and task summary endpoints.',
      assignedTo: alexUser.fullName,
      assigneeId: String(alexUser._id),
      createdById: String(alexUser._id),
      createdByName: alexUser.fullName,
      createdByRole: 'employee',
      priority: 'Medium',
      dueDate: '2026-12-16',
      status: 'Todo',
      tags: ['Performance', 'Backend'],
    },
    {
      title: 'Update Onboarding Empty States',
      description:
        'Refine empty-state illustrations and helper copy on the Tasks and Employees views for newly onboarded teams.',
      assignedTo: mayaUser.fullName,
      assigneeId: String(mayaUser._id),
      createdById: String(mayaUser._id),
      createdByName: mayaUser.fullName,
      createdByRole: 'employee',
      priority: 'Low',
      dueDate: '2026-12-08',
      status: 'Completed',
      tags: ['UX', 'Onboarding'],
    },
    {
      title: 'Q4 Compliance Evidence Export',
      description:
        'Compile audit logs and access control reports for external SOC 2 Type II verification.',
      assignedTo: alexUser.fullName,
      assigneeId: String(alexUser._id),
      createdById: String(adminUser._id),
      createdByName: adminUser.fullName,
      createdByRole: 'admin',
      priority: 'High',
      dueDate: '2026-12-06',
      status: 'Completed',
      tags: ['Audit', 'Operations'],
    },
  ])

  await FileRecord.createCollection()
  await AuditLog.create({
    actor: 'System',
    role: 'admin',
    action: 'DATABASE_SEEDED',
    resource: 'pulseDB',
    status: 'Success',
  })

  console.log('Sample data seeded successfully!')
  await mongoose.disconnect()
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
