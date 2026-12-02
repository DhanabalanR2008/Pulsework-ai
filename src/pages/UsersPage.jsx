import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Edit2, Plus, RefreshCw, Shield, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { userApiService } from '@/services/userApiService'
import { useWorkspace } from '@/context/useWorkspace'
import { getUserSchema } from '@/lib/validations'

export function UsersPage() {
  const { refreshFromMongoDB } = useWorkspace()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)

  const schema = useMemo(() => getUserSchema(Boolean(editingId)), [editingId])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      role: 'member',
    },
  })

  const loadUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await userApiService.getAll()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    reset({
      fullName: '',
      email: '',
      password: '',
      role: 'member',
    })
  }

  const onSubmit = async (data) => {
    setError(null)
    try {
      const payload = {
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        ...(data.password.trim() ? { password: data.password.trim() } : {}),
      }
      if (editingId) {
        await userApiService.update(editingId, payload)
      } else {
        await userApiService.create(payload)
      }
      resetForm()
      await loadUsers()
      refreshFromMongoDB()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save user')
    }
  }

  const handleEdit = (u) => {
    setEditingId(u._id)
    reset({
      fullName: u.fullName || u.name || '',
      email: u.email || '',
      password: '',
      role: u.role || 'member',
    })
  }

  const handleDelete = async (id) => {
    setError(null)
    try {
      await userApiService.remove(id)
      setUsers((prev) => prev.filter((u) => u._id !== id))
      refreshFromMongoDB()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete user')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground">
            MongoDB Atlas User CRUD via sanitized Mongoose API (`/api/users`)
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadUsers} disabled={loading} className="gap-1.5">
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
        <Card className="border-border lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-base">{editingId ? 'Edit User' : 'Create User'}</CardTitle>
            <CardDescription>
              Passwords are hashed with bcrypt and excluded from API responses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="user-name">Full Name</Label>
                <Input
                  id="user-name"
                  placeholder="Alex Rivera"
                  aria-invalid={Boolean(errors.fullName)}
                  {...register('fullName')}
                />
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="user-email">Email</Label>
                <Input
                  id="user-email"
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
                <Label htmlFor="user-password">
                  {editingId ? 'New Password (optional)' : 'Password'}
                </Label>
                <Input
                  id="user-password"
                  type="password"
                  placeholder="Min 6 characters"
                  aria-invalid={Boolean(errors.password)}
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="user-role">Role</Label>
                <select
                  id="user-role"
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
                  {...register('role')}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                </select>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button type="submit" disabled={isSubmitting} className="flex-1 gap-1.5">
                  <Plus className="size-4" />
                  {editingId ? 'Update User' : 'Create User'}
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

        <Card className="border-border lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="size-4 text-primary" />
              MongoDB Users ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium text-foreground">{u.fullName}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs uppercase font-medium">
                        <Shield className="size-3 text-primary" />
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="icon-xs" onClick={() => handleEdit(u)} title="Edit">
                          <Edit2 className="size-3.5 text-primary" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(u._id)} title="Delete" className="text-destructive">
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No users in MongoDB yet. Create one on the left!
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
