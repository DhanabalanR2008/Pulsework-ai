import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Eye,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'
import { mockApiService } from '@/services/mockApiService'

export function TasksPage() {
  const { tasks, users, isAdmin, addMultipleTasks, deleteTask, summarizeTask, summarizeAllTasks } = useWorkspace()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')

  // Axios Mock API Sync State
  const [syncingApi, setSyncingApi] = useState(false)
  const [syncMessage, setSyncMessage] = useState(null)
  const [syncError, setSyncError] = useState(null)

  const handleSyncMockApi = async () => {
    setSyncingApi(true)
    setSyncMessage(null)
    setSyncError(null)

    try {
      const res = await mockApiService.fetchMockTasks(4)
      const mapped = res.data.map((item) => ({
        title: item.title,
        description: `Imported via Axios Mock API (/todos #${item.id}).`,
        status: item.completed ? 'Completed' : 'Todo',
        priority: item.id % 2 === 0 ? 'High' : 'Medium',
        tags: ['MockAPI', 'Axios'],
      }))
      addMultipleTasks(mapped)
      setSyncMessage(`Successfully fetched and imported ${res.data.length} tasks via Axios (${res.duration}ms)!`)
    } catch (err) {
      setSyncError(err.message || 'Failed to sync with Mock API')
    } finally {
      setSyncingApi(false)
    }
  }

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
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncMockApi}
            disabled={syncingApi}
            className="gap-1.5"
          >
            {syncingApi ? (
              <RefreshCw className="size-3.5 animate-spin" />
            ) : (
              <Globe className="size-3.5 text-primary" />
            )}
            <span>{syncingApi ? 'Syncing Axios...' : 'Sync Mock API'}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={summarizeAllTasks} className="gap-1.5">
            <Sparkles className="size-3.5 text-primary" />
            AI Summarize All
          </Button>
          <Link to="/create-task">
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" />
              Create Task
            </Button>
          </Link>
        </div>
      </div>

      {/* Sync Status Banner */}
      {syncMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}
      {syncError && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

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
                <th scope="col" className="px-4 py-3">Assignee</th>
                <th scope="col" className="px-4 py-3">Due Date</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTasks.map((task) => {
                const assignee = users.find((u) => u.id === task.assigneeId)
                return (
                  <tr key={task.id} className="align-top hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 max-w-md">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/tasks/${task.id}`}
                          className="font-mono text-xs text-primary hover:underline font-semibold"
                        >
                          {task.id}
                        </Link>
                        <Link to={`/tasks/${task.id}`} className="font-medium text-foreground hover:text-primary transition-colors">
                          {task.title}
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {task.description}
                      </p>
                      {task.aiSummary && (
                        <div className="mt-2 rounded-lg border border-primary/20 bg-primary/5 p-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-primary">
                            <Bot className="size-3.5" />
                            AI Brief
                          </div>
                          <p className="mt-1 text-foreground/90 text-[11px] leading-relaxed">
                            {task.aiSummary}
                          </p>
                        </div>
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
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-foreground">
                      {assignee?.name || 'Unassigned'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                      {task.dueDate}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link to={`/tasks/${task.id}`} title="View / Edit task">
                          <Button variant="ghost" size="icon-xs">
                            <Eye className="size-3.5 text-muted-foreground" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => summarizeTask(task.id)}
                          title="Generate AI Summary"
                        >
                          <Sparkles className="size-3.5 text-primary" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => deleteTask(task.id)}
                          title={isAdmin ? 'Delete task' : 'Admin only'}
                          className={!isAdmin ? 'opacity-40 cursor-not-allowed' : 'text-destructive'}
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
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">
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
