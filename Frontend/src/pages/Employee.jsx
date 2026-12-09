import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '../config/api'
import { simpleEmployeeSchema } from '@/lib/validations'

function Employee() {
  const [employees, setEmployees] = useState([])
  const [editId, setEditId] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(simpleEmployeeSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  })

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees')
      setEmployees(response.data)
    } catch (error) {
      console.log(error)
      alert('Error fetching employees')
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmployees()
  }, [])

  const addEmployee = async (data) => {
    try {
      await api.post('/employees', data)
      alert('Employee added successfully')
      reset()
      fetchEmployees()
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding employee')
    }
  }

  const updateEmployee = async (data) => {
    try {
      await api.put(`/employees/${editId}`, data)
      alert('Employee updated successfully')
      reset()
      setEditId(null)
      fetchEmployees()
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating employee')
    }
  }

  const editEmployee = (employee) => {
    reset({
      name: employee.name,
      email: employee.email,
    })
    setEditId(employee._id)
  }

  const deleteEmployee = async (id) => {
    if (window.confirm('Are you sure you want to delete?')) {
      try {
        await api.delete(`/employees/${id}`)
        alert('Employee deleted successfully')
        fetchEmployees()
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting employee')
      }
    }
  }

  const resetForm = () => {
    reset({
      name: '',
      email: '',
    })
    setEditId(null)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4">
      <h1 className="text-2xl font-bold text-foreground">Employee Management System</h1>

      <form
        onSubmit={handleSubmit(editId ? updateEmployee : addEmployee)}
        noValidate
        className="flex flex-wrap items-start gap-3 rounded-lg border border-border bg-card p-4"
      >
        <div className="flex-1 min-w-48 space-y-1">
          <input
            type="text"
            placeholder="Enter Employee Name"
            aria-invalid={Boolean(errors.name)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...register('name')}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="flex-1 min-w-48 space-y-1">
          <input
            type="email"
            placeholder="Enter Employee Email"
            aria-invalid={Boolean(errors.email)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {editId ? 'Update Employee' : 'Add Employee'}
          </button>

          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="rounded-lg border border-border bg-card overflow-x-auto">
        <h2 className="border-b border-border px-4 py-3 text-base font-semibold">Employee List</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {employees.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-muted-foreground">
                  No employees found
                </td>
              </tr>
            ) : (
              employees.map((employee) => (
                <tr key={employee._id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium">{employee.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{employee.email}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => editEmployee(employee)}
                      className="rounded border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteEmployee(employee._id)}
                      className="rounded bg-destructive px-2.5 py-1 text-xs font-medium text-white hover:bg-destructive/90"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Employee
