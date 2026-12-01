import axios from 'axios'
import { useEffect, useState } from 'react'

function Employe() {
  const [users, setUsers] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    axios
      .get('https://jsonplaceholder.typicode.com/users')
      .then((res) => setUsers(res.data))
      .catch((err) => console.log(err))
  }, [])

  function addEmploye(event) {
    event.preventDefault()
    if (!name.trim() || !email.trim()) return

    setUsers((currentUsers) => [
      ...currentUsers,
      {
        id: currentUsers.reduce((maxId, user) => Math.max(maxId, user.id), 0) + 1,
        name: name.trim(),
        email: email.trim(),
      },
    ])
    setName('')
    setEmail('')
  }

  function deleteEmploye(id) {
    setUsers((currentUsers) => currentUsers.filter((user) => user.id !== id))
  }

  function updateEmploye(event) {
    event.preventDefault()
    if (!name.trim() || !email.trim()) return

    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === editingId
          ? { ...user, name: name.trim(), email: email.trim() }
          : user
      )
    )
    cancelEdit()
  }

  function startEdit(user) {
    setEditingId(user.id)
    setName(user.name)
    setEmail(user.email)
  }

  function cancelEdit() {
    setEditingId(null)
    setName('')
    setEmail('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-bold text-foreground">List of Employees</h1>

      <form
        onSubmit={editingId ? updateEmploye : addEmploye}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-4"
      >
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          className="h-9 flex-1 min-w-40 rounded-md border border-input bg-background px-3 text-sm"
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          className="h-9 flex-1 min-w-40 rounded-md border border-input bg-background px-3 text-sm"
        />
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
