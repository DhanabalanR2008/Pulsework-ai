import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  ChevronRight,
  Paperclip,
  Plus,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'

function getPriorityPill(priority) {
  switch (priority) {
    case 'Critical':
      return 'border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300'
    case 'High':
      return 'border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-300'
    case 'Medium':
      return 'border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300'
    default:
      return 'border border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-300'
  }
}

function getStatusBadge(status) {
  switch (status) {
    case 'Completed':
      return {
        pill: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
        dot: 'bg-emerald-500',
      }
    case 'In Review':
      return {
        pill: 'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-300',
        dot: 'bg-violet-500',
      }
    case 'In Progress':
      return {
        pill: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300',
        dot: 'bg-sky-500',
      }
    default:
      return {
        pill: 'border-border bg-muted/60 text-muted-foreground',
        dot: 'bg-slate-400',
      }
  }
}

function getInitials(name) {
  return (name || 'U')
    .split(/\s+/)
    .map((n) => n[0]?.toUpperCase())
    .join('')
    .slice(0, 2)
}

export function DashboardPage() {
  const { analytics, tasks, users, currentUser } = useWorkspace()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [assigneeFilter, setAssigneeFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('due-asc')

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = tasks.filter((task) => {
      const matchStatus = statusFilter === 'All' || task.status === statusFilter
      const matchPriority = priorityFilter === 'All' || task.priority === priorityFilter
      const assigneeName =
        users.find((u) => u.id === task.assigneeId)?.name || task.assignedTo || 'Unassigned'
      const matchAssignee = assigneeFilter === 'All' || assigneeName === assigneeFilter
      const matchQuery =
        !q ||
        task.title.toLowerCase().includes(q) ||
        (task.description || '').toLowerCase().includes(q) ||
        assigneeName.toLowerCase().includes(q)
      return matchStatus && matchPriority && matchAssignee && matchQuery
    })

    return [...list].sort((a, b) => {
      if (sortOrder === 'due-asc') {
        return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')
      }
      if (sortOrder === 'due-desc') {
        return (b.dueDate || '').localeCompare(a.dueDate || '')
      }
      return 0
    })
  }, [tasks, users, search, statusFilter, priorityFilter, assigneeFilter, sortOrder])

  const assigneeNames = useMemo(() => {
    const set = new Set()
    tasks.forEach((t) => {
      const name = users.find((u) => u.id === t.assigneeId)?.name || t.assignedTo
      if (name) set.add(name)
    })
    return Array.from(set)
  }, [tasks, users])

  const statusBreakdown = useMemo(() => {
    const counts = {
      Todo: 0,
      'In Progress': 0,
      'In Review': 0,
      Completed: 0,
    }
    tasks.forEach((t) => {
      if (counts[t.status] !== undefined) {
        counts[t.status] += 1
      } else {
        counts.Todo += 1
      }
    })
    const max = Math.max(1, ...Object.values(counts))
    return [
      { label: 'Todo', count: counts.Todo, pct: Math.round((counts.Todo / max) * 100), color: 'bg-slate-400/70' },
      { label: 'Active', count: counts['In Progress'], pct: Math.round((counts['In Progress'] / max) * 100), color: 'bg-sky-500' },
      { label: 'Review', count: counts['In Review'], pct: Math.round((counts['In Review'] / max) * 100), color: 'bg-violet-500' },
      { label: 'Done', count: counts.Completed, pct: Math.round((counts.Completed / max) * 100), color: 'bg-emerald-500' },
    ]
  }, [tasks])

  const progressArcOffset = 157 - (157 * (analytics.completionRate || 0)) / 100

  return (
    <div className="space-y-3.5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-xs text-muted-foreground">
            Plan, prioritize, and track team deliverables in real time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/create-task">
            <Button size="sm" className="gap-1.5 rounded-full px-4 shadow-sm">
              <Plus className="size-3.5" />
              Create Task
            </Button>
          </Link>
          <Link to="/tasks">
            <Button variant="outline" size="sm" className="rounded-full px-4">
              All Tasks
            </Button>
          </Link>
        </div>
      </div>

      {/* Bento KPI Row: 1 Hero Gradient Card + 3 Clean Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-2xl border-0 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900 dark:from-indigo-600 dark:via-indigo-700 dark:to-violet-900 text-white shadow-md">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white/85">Total Tasks</span>
              <Link
                to="/tasks"
                aria-label="View all tasks"
                className="flex size-6 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
              >
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight">{analytics.total}</p>
            <p className="mt-0.5 text-[11px] text-white/75">Active workspace deliverables</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 bg-card/80">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Completed</span>
              <Link
                to="/tasks"
                aria-label="View completed tasks"
                className="flex size-6 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
              {analytics.completed}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-500 font-medium">
              {analytics.completionRate}% completion rate
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 bg-card/80">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">In Progress</span>
              <Link
                to="/tasks"
                aria-label="View running tasks"
                className="flex size-6 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
              {analytics.inProgress}
            </p>
            <p className="mt-0.5 text-[11px] text-sky-500 font-medium">Currently being worked on</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 bg-card/80">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Critical Priority</span>
              <Link
                to="/tasks"
                aria-label="View critical tasks"
                className="flex size-6 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
              {analytics.critical}
            </p>
            <p className="mt-0.5 text-[11px] text-red-500 font-medium">Requires immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Compact Bento Visuals Row: Pill Bar Chart + Semi-Circle Progress */}
      <div className="grid gap-3 lg:grid-cols-12">
        <Card className="rounded-2xl border-border/80 bg-card/80 lg:col-span-7">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Task Pipeline</h2>
                <p className="text-[11px] text-muted-foreground">Distribution across workflow stages</p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                Live
              </span>
            </div>
            <div className="grid grid-cols-4 gap-3 pt-1 items-end h-20">
              {statusBreakdown.map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[11px] font-semibold text-foreground">{item.count}</span>
                  <div className="w-full max-w-9 flex-1 rounded-full bg-muted/60 flex items-end overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-full ${item.color} transition-all duration-300`}
                      style={{ height: `${Math.max(14, item.pct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 bg-card/80 lg:col-span-5">
          <CardContent className="p-3.5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Overall Progress</h2>
                <p className="text-[11px] text-muted-foreground">Workspace completion ratio</p>
              </div>
            </div>

            <div className="flex items-center justify-center py-0.5">
              <div className="relative flex flex-col items-center">
                <svg viewBox="0 0 120 68" className="w-32 h-18 overflow-visible">
                  <path
                    d="M 10 60 A 50 50 0 0 1 110 60"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeLinecap="round"
                    className="text-muted/60"
                  />
                  <path
                    d="M 10 60 A 50 50 0 0 1 110 60"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="157"
                    strokeDashoffset={progressArcOffset}
                    className="text-primary transition-all duration-500"
                  />
                </svg>
                <div className="-mt-7 text-center">
                  <span className="text-xl font-bold text-foreground">{analytics.completionRate}%</span>
                  <p className="text-[10px] text-muted-foreground">Tasks Completed</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-500" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-sky-500" />
                In Progress
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-slate-400" />
                Todo
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tasks (Max 3) */}
      <Card className="overflow-hidden rounded-2xl border-border/80 bg-card/80">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-2.5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Recent Tasks</h2>
            <p className="text-[11px] text-muted-foreground">
              Showing {Math.min(3, filteredTasks.length)} of {filteredTasks.length} tasks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-44 sm:w-52">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="h-8 w-full rounded-full border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-full border border-border bg-background px-3 text-xs text-foreground outline-none"
            >
              <option value="All">All Status</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="In Review">In Review</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-8 rounded-full border border-border bg-background px-3 text-xs text-foreground outline-none"
            >
              <option value="All">All Priority</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              aria-label="Filter by assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="h-8 rounded-full border border-border bg-background px-3 text-xs text-foreground outline-none"
            >
              <option value="All">All Members</option>
              {assigneeNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort tasks"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="h-8 rounded-full border border-border bg-background px-3 text-xs text-foreground outline-none"
            >
              <option value="due-asc">Earliest Due</option>
              <option value="due-desc">Latest Due</option>
            </select>
          </div>
        </div>

        <CardContent className="p-2.5 space-y-1.5">
          {filteredTasks.slice(0, 3).map((task) => {
            const assignee =
              users.find((u) => u.id === task.assigneeId)?.name ||
              task.assignedTo ||
              'Unassigned'
            const isMine =
              task.assigneeId === currentUser?.id ||
              assignee.toLowerCase() === (currentUser?.name || '').toLowerCase()
            const isAdminTask = task.createdByRole === 'admin'
            const assignedByLabel = isAdminTask
              ? `Admin (${task.createdByName || 'Admin'})`
              : task.createdById === currentUser?.id
                ? `${task.createdByName || currentUser?.name} (You)`
                : `${task.createdByName || assignee} (Self)`
            const statusStyle = getStatusBadge(task.status)

            return (
              <Link
                key={task.id}
                to={`/tasks/${task.id}`}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/60 px-3.5 py-2.5 hover:border-primary/40 hover:bg-muted/30 transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-xs font-bold text-foreground">
                    {getInitials(assignee)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {task.title}
                      </p>
                      {task.attachmentUrl && (
                        <Paperclip className="size-3 shrink-0 text-primary" />
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      <span className={isMine ? 'font-medium text-primary' : 'text-foreground/80'}>
                        {assignee}{isMine ? ' (You)' : ''}
                      </span>
                      {' · '}By {assignedByLabel}
                      {task.dueDate ? ` · Due ${task.dueDate}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getPriorityPill(task.priority)}`}
                  >
                    {task.priority}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle.pill}`}
                  >
                    <span className={`size-1.5 rounded-full ${statusStyle.dot}`} />
                    {task.status}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground transition-all" />
                </div>
              </Link>
            )
          })}

          {filteredTasks.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No tasks match your filters. Click <strong>Create Task</strong> to add one.
            </div>
          )}
        </CardContent>

        <div className="border-t border-border/70 bg-muted/20 px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {filteredTasks.length > 3
              ? `${filteredTasks.length - 3} more tasks in workspace`
              : `${filteredTasks.length} total tasks`}
          </span>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Manage all tasks →
          </Link>
        </div>
      </Card>
    </div>
  )
}
