import mongoose from 'mongoose'
import { Employee } from '../models/Employee.js'

export const getEmployees = async (_req, res) => {
  try {
    const list = await Employee.find().sort({ createdAt: -1 }).lean()
    res.status(200).json(list)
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
  try {
    const created = await Employee.create({
      name: String(name).trim(),
      email: String(email).trim(),
      role: role ? String(role).trim() : 'Team Member',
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
