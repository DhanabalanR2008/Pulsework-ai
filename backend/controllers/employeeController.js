import mongoose from 'mongoose'
import { Employee } from '../models/Employee.js'
import { User } from '../models/User.js'

export const getEmployees = async (_req, res) => {
  try {
    const [employees, users] = await Promise.all([
      Employee.find().sort({ createdAt: -1 }).lean(),
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
    ])

    const seenEmails = new Set(
      employees.map((e) => (e.email || '').trim().toLowerCase()).filter(Boolean)
    )

    const userRecords = users
      .filter((u) => {
        const email = (u.email || '').trim().toLowerCase()
        if (!email || seenEmails.has(email)) return false
        seenEmails.add(email)
        return true
      })
      .map((u) => ({
        _id: u._id,
        name: u.fullName,
        email: u.email,
        role: u.title || (u.role === 'admin' ? 'Administrator' : 'Team Member'),
        department: u.organization || 'Workspace',
        fromUserAccount: true,
        createdAt: u.createdAt,
      }))

    res.status(200).json([...employees, ...userRecords])
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getEmployeeById = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid employee ID format.' })
  }
  try {
    const employee = await Employee.findById(id).lean()
    if (!employee) {
      return res.status(404).json({ message: `Employee ${id} not found.` })
    }
    res.status(200).json(employee)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const createEmployee = async (req, res) => {
  const { name, email, role, department } = req.body || {}
  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' })
  }
  const normalizedEmail = String(email).trim().toLowerCase()
  try {
    const [existingEmp, existingUser] = await Promise.all([
      Employee.findOne({ email: normalizedEmail }),
      User.findOne({ email: normalizedEmail }),
    ])
    if (existingEmp || existingUser) {
      return res.status(409).json({ message: 'This email is already in use by another account.' })
    }

    const created = await Employee.create({
      name: String(name).trim(),
      email: normalizedEmail,
      role: role ? String(role).trim() : 'Employee',
      department: department ? String(department).trim() : 'Engineering',
    })
    res.status(201).json(created)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

export const updateEmployee = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid employee ID format.' })
  }
  try {
    if (req.body?.email) {
      const normalizedEmail = String(req.body.email).trim().toLowerCase()
      const [existingEmp, existingUser] = await Promise.all([
        Employee.findOne({ email: normalizedEmail, _id: { $ne: id } }),
        User.findOne({ email: normalizedEmail }),
      ])
      if (existingEmp || existingUser) {
        return res.status(409).json({ message: 'This email is already in use by another account.' })
      }
      req.body.email = normalizedEmail
    }

    const updated = await Employee.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean()
    if (!updated) {
      return res.status(404).json({ message: `Employee ${id} not found.` })
    }
    res.status(200).json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

export const deleteEmployee = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid employee ID format.' })
  }
  try {
    const deleted = await Employee.findByIdAndDelete(id).lean()
    if (!deleted) {
      return res.status(404).json({ message: `Employee ${id} not found.` })
    }
    res.status(200).json({ message: `Employee ${id} deleted.` })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
