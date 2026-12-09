import axios from 'axios'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { simpleEmployeeSchema } from '@/lib/validations'

function Employe() {
  const [users, setUsers] = useState([])
  const [editingId, setEditingId] = useState(null)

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

  useEffect(() => {
    axios
      .get('https://jsonplaceholder.typicode.com/users')
      .then((res) => setUsers(res.data))
      .catch((err) => console.log(err))
  }, [])

  function onSubmit(data) {
    if (editingId) {
      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === editingId
            ? { ...user, name: data.name, email: data.email }
            : user
        )
      )
      cancelEdit()
    } else {
      setUsers((currentUsers) => [
        ...currentUsers,
        {
          id: currentUsers.reduce((maxId, user) => Math.max(maxId, user.id), 0) + 1,
          name: data.name,
          email: data.email,
        },
      ])
      reset({ name: '', email: '' })
    }
  }

  function deleteEmploye(id) {
    setUsers((currentUsers) => currentUsers.filter((user) => user.id !== id))
  }

  function startEdit(user) {
    setEditingId(user.id)
    reset({ name: user.name, email: user.email })
  }

  function cancelEdit() {
    setEditingId(null)
    reset({ name: '', email: '' })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-bold text-foreground">List of Employees</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-wrap items-start gap-2 rounded-lg border border-border bg-card p-4"
      >
        <div className="flex-1 min-w-40 space-y-1">
          <input
            type="text"
            placeholder="Name"
            aria-invalid={Boolean(errors.name)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...register('name')}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="flex-1 min-w-40 space-y-1">
          <input
            type="email"
            placeholder="Email"
            aria-invalid={Boolean(errors.email)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <button
          type="submit"
          className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {editingId ? 'Update' : 'Add'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Cancel
          </button>
        )}
      </form>

      <div className="space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2 text-sm"
          >
            <p>
              {user.id}: {user.name}: {user.email}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(user)}
                className="rounded border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteEmploye(user.id)}
                className="rounded bg-destructive px-2.5 py-1 text-xs font-medium text-white hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Employe
