import { useState } from 'react'
import axios from 'axios'

function Employees() {
  const [users, setUsers] = useState([])

  function showEmployees() {
    axios
      .get('https://jsonplaceholder.typicode.com/users')
      .then((res) => {
        setUsers(res.data)
        console.log(res.data)
      })
      .catch((err) => console.log(err))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-bold text-foreground">List of Employees</h1>
      <button
        type="button"
        onClick={showEmployees}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        show List
      </button>
      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.id} className="rounded-md border border-border bg-card px-3 py-2 text-sm">
            <p>
              {user.id}:{user.name}:{user.email}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Employees
