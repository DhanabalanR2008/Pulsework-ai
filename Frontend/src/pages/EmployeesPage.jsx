import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Edit2, Plus, RefreshCw, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { employeeApiService } from '@/services/employeeApiService'
import { useWorkspace } from '@/context/useWorkspace'
import { employeeDirectorySchema } from '@/lib/validations'

export function EmployeesPage() {
  const { isAdmin } = useWorkspace()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(employeeDirectorySchema),
    defaultValues: {
      name: '',
      email: '',
      role: '',
      department: 'Engineering',
    },
  })

  const loadEmployees = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await employeeApiService.getAll()
      setEmployees(Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Backend API unavailable (start pulseworks-backend on port 5000).')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadEmployees()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    reset({
      name: '',
      email: '',
      role: '',
      department: 'Engineering',
    })
  }

  const onSubmit = async (data) => {
    setError(null)
    try {
      if (editingId) {
        await employeeApiService.update(editingId, data)
      } else {
        await employeeApiService.create(data)
      }
      resetForm()
      await loadEmployees()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save employee')
    }
  }

  const handleEdit = (emp) => {
    setEditingId(emp._id || emp.id)
    reset({
      name: emp.name || '',
      email: emp.email || '',
      role: emp.role || 'Team Member',
      department: emp.department || 'Engineering',
    })
  }

  const handleDelete = async (id) => {
    setError(null)
    try {
      await employeeApiService.remove(id)
      setEmployees((prev) => prev.filter((emp) => (emp._id || emp.id) !== id))
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete employee')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Employee Directory</h1>
          <p className="text-sm text-muted-foreground">
            Manage organization team members and departments
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadEmployees} disabled={loading} className="gap-1.5">
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {isAdmin && (
          <Card className="border-border lg:col-span-1 h-fit">
            <CardHeader>
              <CardTitle className="text-base">{editingId ? 'Edit Employee' : 'Add Employee'}</CardTitle>
              <CardDescription>
                {editingId ? `Updating employee #${editingId}` : 'Create a new employee record'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="emp-name">Full Name</Label>
                  <Input
                    id="emp-name"
                    placeholder="Alex Rivera"
                    aria-invalid={Boolean(errors.name)}
                    {...register('name')}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emp-email">Email</Label>
                  <Input
                    id="emp-email"
                    type="email"
                    placeholder="alex@pulseworks.ai"
                    aria-invalid={Boolean(errors.email)}
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emp-role">Role</Label>
                  <Input
                    id="emp-role"
                    placeholder="Senior Backend Engineer"
                    aria-invalid={Boolean(errors.role)}
                    {...register('role')}
                  />
                  {errors.role && (
                    <p className="text-xs text-destructive">{errors.role.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emp-dept">Department</Label>
                  <Input
                    id="emp-dept"
                    placeholder="Engineering"
                    aria-invalid={Boolean(errors.department)}
                    {...register('department')}
                  />
                  {errors.department && (
                    <p className="text-xs text-destructive">{errors.department.message}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <Button type="submit" disabled={isSubmitting} className="flex-1 gap-1.5">
                    <Plus className="size-4" />
                    {editingId ? 'Update' : 'Add Employee'}
                  </Button>
                  {editingId && (
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card className={`border-border ${isAdmin ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="size-4 text-primary" />
              Team Roster ({employees.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Department</th>
                  {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {employees.map((emp) => {
                  const empId = emp._id || emp.id
                  return (
                    <tr key={empId} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{String(empId).slice(-6)}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{emp.name}</p>
                        <p className="text-xs text-muted-foreground">{emp.email}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground">{emp.role}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{emp.department}</td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-right">
                          {emp.fromUserAccount ? (
                            <span className="inline-flex rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                              Registered
                            </span>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <Button variant="ghost" size="icon-xs" onClick={() => handleEdit(emp)} title="Edit">
                                <Edit2 className="size-3.5 text-primary" />
                              </Button>
                              <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(empId)} title="Delete" className="text-destructive">
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
                {!loading && employees.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
