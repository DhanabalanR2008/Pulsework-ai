import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Eye,
  Paperclip,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'

export function TasksPage() {
  const {
    tasks,
    users,
    currentUser,
    canEditTask,
    canDeleteTask,
    deleteTask,
  } = useWorkspace()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter
      const matchPriority = priorityFilter === 'All' || t.priority === priorityFilter
      const matchQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      return matchStatus && matchPriority && matchQuery
    })
  }, [tasks, search, statusFilter, priorityFilter])

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
      case 'In Review':
        return 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30'
      case 'In Progress':
        return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
      default:
        return 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30'
    }
  }

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-destructive/15 text-destructive border-destructive/30'
      case 'High':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
      case 'Medium':
        return 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30'
      default:
        return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30'
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Task Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, assign, track, and summarize enterprise tasks with AI
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/create-task">
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" />
              Create Task
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, title, or scope..."
            className="h-8 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Enterprise tasks table with priority and actions</caption>
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Task Details</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Priority</th>
                <th scope="col" className="px-4 py-3">Assigned By</th>
                <th scope="col" className="px-4 py-3">Assigned To</th>
                <th scope="col" className="px-4 py-3">Due Date</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTasks.map((task) => {
                const assignee = users.find((u) => u.id === task.assigneeId)?.name || task.assignedTo || 'Unassigned'
                const isMine =
                  task.assigneeId === currentUser?.id ||
                  assignee.toLowerCase() === (currentUser?.name || '').toLowerCase()
                const assignedBy =
                  task.createdByRole === 'admin'
                    ? `Admin (${task.createdByName || 'Admin'})`
                    : task.createdById === currentUser?.id
                      ? `${task.createdByName || currentUser?.name} (You)`
                      : `${task.createdByName || assignee} (Self)`
                const editable = canEditTask(task)
                const deletable = canDeleteTask(task)
                return (
                  <tr key={task.id} className="align-middle hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-2.5 max-w-md">
                      <Link
                        to={`/tasks/${task.id}`}
                        className="font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {task.title}
                      </Link>
                      {task.attachmentUrl && (
                        <a
                          href={task.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 rounded border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-primary hover:underline"
                        >
                          <Paperclip className="size-3" />
                          {task.attachmentName || 'Attachment'}
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${getStatusBadge(task.status)}`}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${getPriorityBadge(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                      {assignedBy}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-foreground">
                      <span className={isMine ? 'font-semibold text-primary' : ''}>
                        {assignee}{isMine ? ' (You)' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                      {task.dueDate}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/tasks/${task.id}`}>
                          <Button variant="outline" size="xs" className="gap-1">
                            <Eye className="size-3" />
                            {editable ? 'View Details' : 'View'}
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          disabled={!deletable}
                          onClick={() => deleteTask(task.id)}
                          title={
                            deletable
                              ? 'Delete task'
                              : 'Only admins or the employee who created this task can delete it'
                          }
                          className={!deletable ? 'opacity-40 cursor-not-allowed' : 'text-destructive'}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No tasks match the active filters or search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
